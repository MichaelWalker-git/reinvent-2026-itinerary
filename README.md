# Horus re:Invent 2026 itinerary

A responsive static event guide for November 30 through December 3, 2026. Published with GitHub Pages from the root of `main`.

## Local preview

Run `python3 -m http.server 8080` from this directory, then open http://localhost:8080.

## Update the itinerary

Edit `events.json` and push to `main`. Dates and times use Las Vegas time (PST, UTC-08:00). Use `null` for unknown dates or times. Calendar downloads include only events with known dates and times and handle events ending after midnight.

Admission labels and organizer references come from the supplied planning notes. No email, calendar, ticket, or organizer verification was performed for this build. Some events from the original summary have incomplete details. Pending or declined invitations appear separately on the page. Updates are manual; the site has no access to email or calendars.

The calendar download includes all timed events, including overlapping options. It is a reference schedule, not a travel plan.

## Files

- `index.html`: page content and structure
- `style.css`: responsive styles
- `app.js`: filters, search and calendar downloads
- `events.json`: editable event data
