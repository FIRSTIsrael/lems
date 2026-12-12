# Portal components and product review

Start a review by naming the visitor, the task and the information they have when they arrive. For example, a team at a venue might know only its number. The first test is whether it can find its next scheduled match, table and available score without knowing the division. Check this path before choosing which existing components to reuse.

## Local preview

From the repository root, run `npm run storybook` and open [Storybook](http://127.0.0.1:6006/). The preview uses isolated examples, local font files and the portal theme. It works without a database. The language control switches both the messages and direction. A story link records the intended destination in Actions. Check actual route changes in the [local portal](http://localhost:3000/).

| Where to start | What to check |
| --- | --- |
| [Foundations / Guidelines](http://127.0.0.1:6006/?path=/story/foundations-guidelines--overview-story) | Color roles, type, spacing and standard actions |
| [Frame / Portal](http://127.0.0.1:6006/?path=/story/frame-portal--directory) | Navigation, search dialog, language, active section and the skip link |
| [Frame / Home](http://127.0.0.1:6006/?path=/story/frame-home--competition-day) | Team search, return shortcut, event order, results visibility, loading and recovery |
| [Frame / Events](http://127.0.0.1:6006/?path=/story/frame-events--upcoming) | Event cards, past results, season selection, search order, empty states and retry |
| [Frame / Competition day](http://127.0.0.1:6006/?path=/story/frame-competition-day--before-first-match) | Match time, table, judging, delayed and active matches, scores, previous activities, incomplete results and errors |
| [Patterns / Search / Choose event](http://127.0.0.1:6006/?path=/story/patterns-search--choose-event) | Choose between two events by name and location without a default selection |
| Patterns / Page heading | One h1, season selection and local search |
| Patterns / Directory rows | Team name, number direction and destination |
| Patterns / Filter controls | Keyboard selection, clearing and exclusive editions |
| Patterns / Search | Minimum length, loading, matches, keyboard selection and service failure |
| Patterns / Feedback | Loading, empty results and retry |

## Working rules

- Put shared measurements and color roles in [tokens](src/ui/tokens.ts). Apply them through the [theme](src/theme.ts). Prefer the MUI palette and logical spacing over local hex values and physical margins.
- Start with a white page, ink text and one clear task. Use type, space and thin rules to separate groups. Reserve FIRST blue for actions, selection and context. Keep brand red separate from the darker error text. Include words alongside status colors.
- Use an 8 px spacing unit, 16 px phone gutters, 24 px section gaps and 44 px primary touch targets. Let translated text wrap before it collides with controls. Choose page width according to content density.
- Use PageContainer and PageHeading for the page structure. Give each page one primary heading. Keep page filters close to the list they change. PortalSearch navigates across the site. FilterInput narrows the current list. Give each destination one link and one keyboard stop.
- Use next-intl in the UI and maintain all three dictionaries. Use logical alignment in RTL and LTR. Isolate names with bdi, keep team numbers and table identifiers in LTR, and format times in the event time zone.
- Keep fetches, URL parameters and routing in the application layer. Components receive data and callbacks. Keep fixtures inside the story dependency graph. The application must show genuine loading, empty and failure states.
- For competition views, distinguish scheduled time, actual status, submitted scores and published awards. Zero is a score. A missing score, a missing rank and a failed request are separate states. Keep practice tools clearly identifiable.

## Home

- Keep the FIRST logo in the navigation. Use `colors.homeIntro` (#DFEFF9) behind the page title and search. Reserve the stronger FIRST blue for the current event and actions.
- At 680 px and above, give the title and search equal columns in reading order. Below 680 px, put the search immediately after the introduction. Check 320, 390 and 731 px as well as a wide screen. Keep the search action visible and its focus ring clear.
- Show up to three events, starting with competition days in progress. Use a results link only for a published past event. Offer a removable return link only while the previously viewed event is active in this tab.
- Give the footer its own space below the scrolling content. At very short heights, let the whole document scroll so the keyboard and footer leave room for search.

## Events

- Put today's events first, followed by the next dates at each venue. Use the API status and the venue time zone. Keep the date in the same place on every card. Use a solid blue band for today and a pale band with the weekday for upcoming events.
- Fit up to three cards per row with a minimum width of 328 px, shrinking a single card to fit smaller phones. Reveal six at a time. Use one event per card and keep the scoreboard link separately actionable. Only unofficial events need a label.
- List past events below the grid, most recent first. Offer a jump link when more than two current events precede the list. Link to results only after publication.
- When there are events but none scheduled after today, show a brief status after today's cards and before past results. Keep separate messages for an empty season, loading and failed requests.
- Show the season control when there is a choice or a failed season link can be recovered. Keep the header search as the single entry point. Prioritize events for text queries on this page and preserve direct team number lookup.

## Competition day

1. Search accepts a team number with or without #. The public API returns visible events for today's date at the venue. A single event opens the team's schedule. Multiple events require a choice. Without an event today, open the team profile.
2. The event band identifies the event and division. Keep the team name, next scheduled time, table identifier and score state in the first phone viewport. Use the actual table name in text. Avoid decorative photography, table graphics and repeated status cards.
3. Only a reported in-progress match can be called current. Keep overdue matches labeled as scheduled and show a timing notice. Show judging or practice that precedes the next match. The schedule control reveals all entries in chronological order.
4. Match a score to the event match number only through stage and team round. Practice points have their own heading. After the competition, lead with results. Show awards only after publication.
5. Poll every 90 seconds and refresh on reconnect. Keep the last successful data visible on a failed refresh with an explicit notice. Preserve the return route to the team when opening a practice tool.

## Review a change

1. Walk through the actual route on a narrow viewport with a realistic task. Record any extra selection, misleading label or intermediate page.
2. In Storybook, exercise Hebrew, English and Polish at phone, tablet and desktop widths. Check long names, keyboard controls, visible focus, Escape and return focus. Read the Interactions and Accessibility panels.
3. Type-check the application and the preview separately with `npx tsc -p apps/portal --noEmit --incremental false` and `npx tsc -p apps/portal/.storybook --noEmit --incremental false`.
4. Run `npm run build-storybook` to write a static preview to `dist/storybook/portal`. The static build compiles the stories. Open stories with play functions to run their interaction checks.
5. Verify the task again with the portal and API running. Confirm the result at each step with the visible data and the URL.
