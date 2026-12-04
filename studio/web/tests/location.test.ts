import { describe, expect, it } from "vitest";
import { formatPlace, parsePlace, tabAfterKey, TAB_GROUPS, titleOf, VIEWS } from "../lib/location";

describe("a place in Studio as an address", () => {
  it("round-trips a use case and its screen", () => {
    const place = parsePlace("?ws=venues&uc=bookings&view=design");
    expect(place).toEqual({ workspace: "venues", area: "use-cases", useCase: "bookings", view: "design" });
    expect(formatPlace(place)).toBe("?ws=venues&uc=bookings&view=design");
  });

  it("writes nothing for the start screen and leaves the overview out", () => {
    expect(formatPlace(parsePlace(""))).toBe("");
    expect(formatPlace({ area: "use-cases", useCase: "bookings", view: "overview" })).toBe("?uc=bookings");
  });

  it("round-trips the access screen and a release review", () => {
    expect(formatPlace(parsePlace("?area=access"))).toBe("?area=access");
    expect(parsePlace("?area=review&review=supply")).toMatchObject({ area: "review", review: "supply" });
    expect(formatPlace({ area: "review", review: "supply", view: "overview" })).toBe("?area=review&review=supply");
  });

  it("drops what it does not know instead of guessing", () => {
    expect(parsePlace("?uc=Not%20An%20Id&view=design")).toEqual({ workspace: undefined, area: "use-cases", useCase: undefined, view: "overview" });
    expect(parsePlace("?uc=bookings&view=admin").view).toBe("overview");
    expect(parsePlace("?area=elsewhere&uc=bookings")).toMatchObject({ area: "use-cases", useCase: "bookings" });
    expect(parsePlace("?area=review&review=../etc").review).toBeUndefined();
    expect(parsePlace("?ws=<script>").workspace).toBeUndefined();
  });

  it("never reads or writes a token", () => {
    const place = parsePlace("?uc=bookings&token=secret&authorization=Bearer%20x");
    expect(JSON.stringify(place)).not.toContain("secret");
    expect(formatPlace(place)).toBe("?uc=bookings");
  });
});

describe("the tabs of a use case", () => {
  it("every screen is in exactly one group", () => {
    const grouped = TAB_GROUPS.flatMap((g) => g.tabs.map((t) => t.view));
    expect([...grouped].sort()).toEqual([...VIEWS].sort());
    expect(new Set(grouped).size).toBe(grouped.length);
  });

  it("arrow keys move through the tabs and wrap; other keys do nothing", () => {
    expect(tabAfterKey("overview", "ArrowRight")).toBe("onboarding");
    expect(tabAfterKey("overview", "ArrowLeft")).toBe("application");
    expect(tabAfterKey("application", "ArrowRight")).toBe("overview");
    expect(tabAfterKey("design", "Home")).toBe("overview");
    expect(tabAfterKey("design", "End")).toBe("application");
    expect(tabAfterKey("design", "Enter")).toBeNull();
  });

  it("names the browser tab after the place", () => {
    expect(titleOf({ area: "use-cases", useCase: "bookings", view: "design" }, { useCase: "Bookings" })).toBe("Bookings · Design (draft) — Autology Studio");
    expect(titleOf({ area: "access", view: "overview" }, {})).toBe("Access — Autology Studio");
    expect(titleOf({ area: "use-cases", view: "overview" }, {})).toBe("Autology Studio");
  });
});
