# Cebu demo route geometry

Updated 2026-09-10. These are approximate reference-based demo paths, not official
LTFRB routes, timetables, legal turn instructions, or production navigation data.

## Sources and priority

1. The supplied written 13C, 13H, and 24G descriptions determine the intended
   corridors and termini.
2. Both supplied PDF maps were rendered and visually inspected, including their
   Ayala, Colon, Talamban/Pit-os, Foodland/Country Mall, and Mandaue Centro details:
   `13talamban62pitos-r2.pdf` and `2122mandaue23lapulapu-r2.pdf`. These are private
   tourist route maps marked draft 21 April 2017, not official current routing.
3. Road vertices come from OpenStreetMap, retrieved through Overpass on
   2026-09-10. Corridor waypoints were joined through connected drivable road
   edges, respecting mapped way direction and avoiding private/no-access roads.
   No runtime routing request, API key, or new mapping library is needed.

© OpenStreetMap contributors. Road geometry is derived from OSM under the
[Open Database License](https://www.openstreetmap.org/copyright).
The PDFs are referenced, not redistributed in this repository.

## Files and directional shapes

`routes.ts` contains route labels, colors, and fleet sizes. Each geometry JSON
contains `outbound` and `inbound` coordinate arrays. The existing `coordinates`
property exposes outbound; `returnCoordinates` exposes inbound. All latitude and
longitude values, including USC-TC's road-entrance marker, live in data files.

| File | Outbound vertices | Inbound vertices | Approx. km out / back |
| --- | ---: | ---: | ---: |
| `route-geometries/13c.json` | 605 | 483 | 12.69 / 10.49 |
| `route-geometries/13h.json` | 623 | 613 | 11.83 / 12.26 |
| `route-geometries/24g.json` | 492 | 509 | 10.38 / 10.54 |

Distances are approximate. They describe the demo shape, not an official trip.

## Reference decisions

- **13C:** Tintay approach via H. Abellana; Gov. M. Cuenco past USC-TC and
  Country Mall; Archbishop Reyes; the PDF's Mindanao–Samar–Luzon business-park
  loop; General Maxilom, F. Ramos/Junquera per the written description; Colon
  past the Metro/Pelaez side to the obelisk circulation. The return uses
  D. Jakosalem, P. del Rosario/Imus, Echavez, Gorordo/Reyes and passes the Ayala
  terminal frontage. It is not the reversed southbound polyline. The written
  F. Ramos corridor takes priority over the older PDF's narrower downtown variant.
- **13H:** Pit-os/Bacayan and Miñoza (the mapped Talamban–Pit-os corridor) to
  Cuenco and USC-TC, Foodland, A.S. Fortuna, M.C. Briones, A. del Rosario and
  S.B. Cabahug, then P. Zamora/B. Ceniza to the mapped public-market frontage.
  Return uses the Centro street circulation, S.B. Cabahug/Don Ouano/P. Burgos,
  A.C. Cortes to M.C. Briones and A.S. Fortuna. This preserves different Centro
  approaches. Pacific Mall lies on 24G's north-road corridor; no unsupported
  extra 13H detour to Pacific Mall is added to the written Mercado flow.
- **24G (prototype correction, September 13):** Consolacion → Cebu North Road / M.C. Briones → Maguikay → A.S. Fortuna → Foodland → Gov. M. Cuenco → USC-TC → Talamban / Bacayan → Pit-os Terminal. Replaces the Country Mall turnaround at the user’s direction. Reuses the already reference-aligned 13H northbound and southbound road shapes at exact common Foodland vertices; no straight-line connector added. The change is user-directed approximate prototype routing, not a newly verified official route.
- Tintay, Pit-os and Consolacion use road-access turnaround points close to the
  named terminals/landmarks. Exact terminal bay movements are not surveyed.
  Each outbound end equals its inbound start, and the return end equals the
  outbound start, so the simulator can circulate without teleportation.

## Validation and limits

- The original 3,319 consecutive segments across the six shapes were checked against
  adjacent vertices of connected OSM drivable ways in the retrieved road graph.
  The longest source segment is approximately 394 m on a straight mapped road;
  bends retain their intermediate OSM vertices rather than landmark-to-landmark
  chords. No cross-block connector was added.
- Road overlays were visually compared with both PDFs, specifically the Ayala
  loop, downtown direction split, Pit-os curve/Tintay branch, Foodland turn,
  Country Mall turnaround and Centro circulation.
- Automated tests check all endpoint joins, required landmark proximity, route
  vertex counts, maximum segment length, fleet allocation, and movement on the
  correct outbound/inbound shape over 12 simulated hours.
- The source clock, subscription lifecycle, speed, capacity, status and timestamps
  are retained. All 13 vehicles operate: 13C-01…05, 13H-01…04, 24G-01…04.
- Mobile and web use Leaflet / OpenStreetMap. Solid outbound and dashed
  inbound paths are independently colored. Route switches control visibility;
  selection emphasizes one route while retaining the others at reduced opacity.
  USC-TC remains a permanent landmark and is included when fitting route bounds.
- This checks street geometry, not current route authorization, temporary road
  closures, bus-specific restrictions, every turn-restriction relation or precise
  terminal operations. Native on-device rendering still requires a device check.
