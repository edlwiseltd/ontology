# Autology Studio — UX review and first wayfinding increment

*4 December 2026. A review of every Studio screen as a person sees it (desktop dark and light, phone), and one
increment built from it. Presentation and navigation only: no rule, permission, route or Engine behaviour changed,
and no component decides anything. No new dependency.*

## 1. What the review found

| # | Finding | Who it hurts | Severity |
|---|---|---|---|
| 1 | **No address for where you are.** Reloading the page, or the browser's Back button, lost the use case and the tab; a screen could not be bookmarked or sent to a colleague | Everyone, every session | High |
| 2 | **Eight flat tabs** with no order of work: looking, designing, governing and operating were mixed | New designers and reviewers | High |
| 3 | **The sidebar mixed four things**: use cases, workspace administration, a form (release review) that was always open, and roadmap notes. Long use-case names wrapped around the stage pill | Everyone | Medium |
| 4 | **The Access page is one very long page** (members, two forms, approvals, AI provider, review, token, tenant, an unbounded history) with no way to jump | Administrators, approvers | Medium |
| 5 | **Sign-in**: the card sat off-centre with a cut-off background band; the token could not be shown while typing; no word on what to do without a token | First-time users | Medium |
| 6 | **No feedback while a use case opens**: the previous use case stayed on screen under the new selection | Everyone | Medium |
| 7 | **A link to a use case one may not open** was an unhandled error (a blank wait) | Anyone following a link | Medium |
| 8 | **Keyboard**: every tab was a separate stop; no skip link; tabs were not tied to their panel for a screen reader | Keyboard and screen-reader users | Medium |
| 9 | **Long lines**: notices ran the full width of a wide screen (150+ characters) | Everyone, on large screens | Low |
| 10 | The graph's minimap was an empty box in the dark theme | Designers | Low |

Not problems: the token system, contrast (guarded by a test), the phone drawer, the honest notices about what is
simulated. They stay.

## 2. What was built

| Finding | Change | Where |
|---|---|---|
| 1 | The address names the workspace, the use case and the screen (`?ws=venues&uc=bookings&view=design`; `?area=access`; `?area=review&review=…`). Reload, Back, Forward and shared links keep the place; the browser tab is named after it. The address never carries a token and grants nothing: the platform decides again when it is opened. Unknown or malformed parts are dropped, never guessed | `studio/web/lib/location.ts`, `components/Workbench.tsx` |
| 2 | Tabs grouped under four small labels: **Status** (Overview), **Design** (Onboarding, Active model, Design (draft), Agents & tools), **Govern** (Releases), **Operate** (Simulation runs, Application). One row that scrolls sideways on a phone and keeps the current tab in sight. Tab names unchanged | `Workbench.tsx`, `app/globals.css` |
| 3 | The sidebar holds places only: use cases (name on its own line, identifier and stage below; a filter appears above five use cases), Access, and **Release review** as a place of its own with its form in the main area. The roadmap note moved to the start screen. The bar and the sidebar stay put while the page scrolls | same |
| 4 | "On this page" links that stay in view, and a history that keeps its height (newest first, scrolls inside) | `components/AccessView.tsx` |
| 5 | Centred sign-in with the mark, show/hide for the token, a line on what the token lets you see and whom to ask for one; a proper "Opening your workspace…" state | `Workbench.tsx` |
| 6 | A thin moving line under the bar while a use case opens (`aria-busy`); nothing shifts | same |
| 7 | A link that cannot be opened says so on the start screen and shows nothing of the use case; a link naming a workspace the identity is not in opens the identity's own | same |
| 8 | Arrow keys, Home and End move between tabs (one tab stop); tabs are tied to their panel; "Skip to the content" link | same |
| 9 | Paragraphs in the main area stop at 96 characters | `globals.css` |
| 10 | Minimap nodes take the accent | `globals.css` |

**Tests.** `studio/web/tests/location.test.ts` (8 tests): addresses round-trip, malformed parts are dropped, a
token is never read or written, every screen is in exactly one group, keyboard order. The browser suites gained one
step in two places (a release approver now opens "Release review" before typing an identifier); no check was removed.

## 3. Technology: what is used, and what was deliberately not added

| Topic | Position |
|---|---|
| Stack | Next.js 16, React 19, TypeScript 5.9, React Flow 12: current. Nothing to migrate |
| Component library (Radix, shadcn/ui, MUI…) | **Not added.** The problems found were of structure and wayfinding, not of missing widgets. Every dependency here is pinned, audited in CI and listed in the licence inventory, so each one has a standing cost. The first real need will be an accessible dialog and menu: then one headless-primitives package is worth it |
| CSS framework (Tailwind) | **Not added.** One token file already drives Studio and every generated application; a second styling system would split it |
| Platform features used | Native history API, `color-mix`, sticky positioning, `ResizeObserver`, reduced-motion media query. No polyfill, no runtime cost |

## 4. Next, in order of value

| # | Step | Note |
|---|---|---|
| 1 | **French and English** (interface text in one catalogue, language in the bar) | The largest remaining gap for the people who will use it |
| 2 | **Overview as a "what next" screen**: the one next action for this person in this stage, with the reason when it is blocked | Uses what the platform already answers (readiness, promotion gates) |
| 3 | **Onboarding stepper states** (done, current, to do) and a progress count | The nine steps look alike today |
| 4 | **Access as sections with their own addresses** (Members, Requests, History) | The address module already allows it |
| 5 | **Shared React components** for card, notice, pill, table and form field | Removes repeated markup; a precondition for the evidence panel if DI-3 (c) is approved |
| 6 | Dialogs for confirmations with a reason, replacing the page-level "reason" field | Needs the headless-primitives decision above |
| 7 | A usability pass with two real users (one designer, one approver) | Nothing here was tested with a person yet |

## 5. Limits

Reviewed by the engineering side on synthetic data; no user was observed. Screens were checked at 1440 px (dark and
light) and 390 px. The generated applications' runtime was not changed in this increment.
