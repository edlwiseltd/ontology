// Where a person is in Studio, as an address: reloading, going back and sharing a link keep the place.
// The address names things only (a workspace, a use case, a screen). It never carries a token, and it grants
// nothing: the platform decides again what the person may see when the address is opened.

export const VIEWS = ["overview", "onboarding", "model", "design", "agents", "releases", "runs", "application"] as const;
export type View = (typeof VIEWS)[number];
export type Area = "use-cases" | "access" | "review";

export interface Place {
  workspace?: string;
  area: Area;
  useCase?: string;  // the use case open in the workbench
  view: View;
  review?: string;   // the use case a release approver named
}

const ID = /^[a-z0-9][a-z0-9-]{0,62}$/;
const id = (value: string | null): string | undefined => (value && ID.test(value) ? value : undefined);

/** Read a place from a query string. Anything unknown or malformed is dropped, never guessed. */
export function parsePlace(search: string): Place {
  const q = new URLSearchParams(search);
  const view = VIEWS.find((v) => v === q.get("view")) ?? "overview";
  const workspace = id(q.get("ws"));
  if (q.get("area") === "access") return { workspace, area: "access", view: "overview" };
  if (q.get("area") === "review") return { workspace, area: "review", review: id(q.get("review")), view: "overview" };
  return { workspace, area: "use-cases", useCase: id(q.get("uc")), view: id(q.get("uc")) ? view : "overview" };
}

/** The query string of a place: only what differs from the start screen is written. */
export function formatPlace(place: Place): string {
  const q = new URLSearchParams();
  if (place.workspace) q.set("ws", place.workspace);
  if (place.area === "access") q.set("area", "access");
  else if (place.area === "review") { q.set("area", "review"); if (place.review) q.set("review", place.review); }
  else if (place.useCase) { q.set("uc", place.useCase); if (place.view !== "overview") q.set("view", place.view); }
  const text = q.toString();
  return text ? `?${text}` : "";
}

/** The tabs of a use case, grouped by what a person is doing: looking, designing, governing, operating. */
export const TAB_GROUPS: { label: string; tabs: { view: View; name: string }[] }[] = [
  { label: "Status", tabs: [{ view: "overview", name: "Overview" }] },
  { label: "Design", tabs: [{ view: "onboarding", name: "Onboarding" }, { view: "model", name: "Active model" },
                            { view: "design", name: "Design (draft)" }, { view: "agents", name: "Agents & tools" }] },
  { label: "Govern", tabs: [{ view: "releases", name: "Releases" }] },
  { label: "Operate", tabs: [{ view: "runs", name: "Simulation runs" }, { view: "application", name: "Application" }] },
];

export const TAB_NAMES: Record<View, string> = Object.fromEntries(
  TAB_GROUPS.flatMap((g) => g.tabs.map((t) => [t.view, t.name]))) as Record<View, string>;

/** The tab a key moves to from the current one (arrows, Home, End), as the tabs pattern asks. */
export function tabAfterKey(current: View, key: string): View | null {
  const order = TAB_GROUPS.flatMap((g) => g.tabs.map((t) => t.view));
  const at = order.indexOf(current);
  if (key === "ArrowRight") return order[(at + 1) % order.length];
  if (key === "ArrowLeft") return order[(at - 1 + order.length) % order.length];
  if (key === "Home") return order[0];
  if (key === "End") return order[order.length - 1];
  return null;
}

/** The browser tab's title for a place. */
export function titleOf(place: Place, names: { useCase?: string; workspace?: string }): string {
  const here = place.area === "access" ? "Access"
    : place.area === "review" ? `Release review${place.review ? ` · ${place.review}` : ""}`
    : names.useCase ? `${names.useCase} · ${TAB_NAMES[place.view]}` : names.workspace ?? "";
  return here ? `${here} — Autology Studio` : "Autology Studio";
}
