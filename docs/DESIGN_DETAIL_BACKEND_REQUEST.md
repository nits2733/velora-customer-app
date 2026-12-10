# Request to the backend / admin dashboard: richer design detail

**Status:** proposal. Nothing here exists yet; the customer app does not call it. The app must not invent these
fields, so the pins and the material inspector on `/design/[id]` stay hidden until the backend sends them.

## Why

The design page can show everything `GET /api/explore/designs/{id}` sends today (gallery, description, style tags,
materials text, facts, estimates). Two parts of the intended design need data the admin cannot enter yet:

1. **Numbered pins on the photo** ("Wall-Mounted Planter Grid", tap to read about it).
2. **Material & finish inspector** (tap a material: name, finish tag, description, suitability, alternative idea).

Both describe a *specific photo*, so they must be entered by the admin together with the photo. They cannot live in
the app: a pin on the wrong photo is worse than no pin. (For example, the seeded "Vertical Garden Balcony", id 104,
serves a building-facade photo; copy written for an interior balcony with a trellis does not describe it.)

## Proposed fields (all optional; omitted when empty, like the other detail fields)

Added to the admin create/replace body (`POST /portfolio`, `PUT /portfolio/{id}`) and to
`GET /api/explore/designs/{id}`:

```json
{
  "hotspots": [
    { "x": 0.62, "y": 0.31, "title": "Wall-Mounted Planter Grid", "body": "Modular powder-coated pockets anchored to masonry, keeping floor space completely open." }
  ],
  "materialDetails": [
    { "name": "Wall-Mounted Planters", "finish": "Powder-Coated", "description": "Lightweight galvanized steel troughs with integrated drip trays to prevent facade staining.", "suitability": "Covered & semi-open balconies", "alternative": "Terracotta or fiber-clay pots" }
  ]
}
```

Rules that keep the data honest:

- `hotspots[].x` / `y`: fractions `0..1` from the left / top of **`images[0]`** (the cover). Order in the array is the
  pin number. Max 8. `title` required (<= 60 chars), `body` optional (<= 240).
- Pins belong to the cover. If the admin replaces the cover image, the dashboard should warn that pins must be
  re-placed (or clear them), so they never sit on a different photo.
- `materialDetails[].name` required; `finish`, `description`, `suitability`, `alternative` optional (short text).
  `name` should match an entry of the existing `materials` text, or the app lists it as its own chip.
- Public read only changes `GET /explore/designs/{id}`; the list endpoint stays unchanged (cards do not need them).
- Visibility rules, caching and cleanup are unchanged. No new Cloudinary assets are involved.

## Admin dashboard

- A pin editor on the cover image: click to place, drag to move, title and body per pin.
- A repeater for material details.
- Preview of the customer layout is optional.

## Customer app work once the contract exists

- Parse the two arrays in `types/explore.ts` (generated types from the updated OpenAPI file).
- Render pins on the cover in `/design/[id]` with a caption panel; render the material chips with the inspector card.
- Hide each block when its array is empty. Add tests with a real response.
