<div align="center">

# GTA 6 Collectibles Tracker

**Every collectible in Leonida, one clear plan.** Tick things off, see what still counts toward 100%, catch the missables before they vanish, and let the tracker suggest the smartest thing to grab next.

[![Live](https://img.shields.io/badge/Live_app-GitHub_Pages-ff4f9a?style=flat-square)](https://bigo47025.github.io/gta6-collectibles-tracker/)
[![JavaScript](https://img.shields.io/badge/JavaScript-no_build_step-f7df1e?style=flat-square)](app.js)
[![Data](https://img.shields.io/badge/Data-JSON-35d0c0?style=flat-square)](data/collectibles.json)
[![License](https://img.shields.io/badge/Code-MIT-lightgrey?style=flat-square)](LICENSE)

**[Open the live tracker](https://bigo47025.github.io/gta6-collectibles-tracker/)** (works on a phone)

</div>

![Overview: progress ring, chapter picker and the Next best grab panel](docs/overview.png)

## What it does

| Area | What you get |
| --- | --- |
| **Overview** | A progress ring per category, your overall count, and bars for each collectible **100% target** with a marker at the number the game asks for (for example 100 of 125 flamingos). |
| **Next best grab** | Up to five ranked suggestions with a **Show me** button that jumps to the filtered list. It puts missables first (based on the chapter you say you're in), then sets that need every single item, then the card set closest to complete, then the area with the most unfound items that still count. |
| **Checklist** | 797 named items: search, and filter by category, area, found or not, missable only, and counts for 100%. Big tick buttons, per-item notes, and card-set chips that show how close each set is. |
| **My items** | Counters for sets whose locations aren't fully mapped yet (flamingos, underwater discoveries, styles and more), plus your own custom items and categories. |
| **Backup** | Export or import your progress as JSON. It saves automatically in `localStorage`, with no account and no server. |

<p>
<img src="docs/targets.png" alt="100% target bars with markers" width="49%">
<img src="docs/checklist.png" alt="Card checklist with set chips" width="49%">
</p>
<p><img src="docs/mobile.png" alt="Phone layout of Next best grab" width="32%"></p>

## What's confirmed and what isn't

The game launched on **November 19, 2026**. This tool only lists what public guides have confirmed, and it says so in the app when something isn't.

| Status | Categories |
| --- | --- |
| **Fully listed by name and area** | 480 collectible cards (18 sets), 108 WAiNK scans (landmarks, curiosities, sculptures, Peewees billboards, No Flusher tags), 112 Ahol street art pieces, 5 1010 murals, 7 book swaps, 18 meditations, 5 playlist posters, 16 Wyman's car entries (Ultimate Edition) |
| **Partly listed, the rest unconfirmed** | Magazines, books & comics (26 of 27 named), cocaine flamingos (8 of 125 mapped), luxury watches and styles (4 of 79), underwater discoveries (count only, 33) |
| **Disputed** | Kenton's Treasures: the 100% list shows 7 sets, while guides name 6 to 8 dive sites. All 8 named sites are listed. |

- Category totals come from the in-game Progress menu as reported by two guides, which agree.
- **Missable** flags come from source notes: magazine copies that disappear after Chapters 1, 2 and 3, the Chapter 1-only meditation, and the 1010 murals that PowerPyx marks missable.
- Locations are given **by area only**. All descriptions are written fresh for this project. Open the source guides for exact spots.

## Data

Everything lives in [`data/collectibles.json`](data/collectibles.json), so updating it is just a data change:

```json
{ "id": "cards-angel-cienfuegos-pink", "cat": "cards", "name": "Angel Cienfuegos (Pink)", "set": "Vice City Flamingos", "area": "Abismo Key" }
```

Categories carry `total`, `listed`, `need` (for 100%), `countStatus` and a `listNote` that explains any gap.

## Sources

- [GTA VI Field Guide: every collectible set](https://gtafieldguide.com/guides/collectibles/): item names, areas and missable notes (page checked Nov 23, 2026)
- [PowerPyx: GTA 6 Collectible Guide (Progress Database)](https://www.powerpyx.com/gta-6-collectible-guide-progress-database/): category and set counts, cross-check
- [GTABase: GTA 6 100% Completion Guide](https://www.gtabase.com/articles/gta-6/gta-6-100-completion-guide-interactive-checklist): 100% targets
- [Rockstar Games: Grand Theft Auto VI out now](https://www.rockstargames.com/VI/out-now): release date and platforms

All of them were read on December 6, 2026.

## Run it locally

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

It's plain HTML, CSS and JavaScript with no dependencies.

## Related

- [GTA 6 Completion Planner](https://github.com/Bigo47025/gta6-completion-planner): the full 100% checklist and an "I have 45 minutes" session planner
- [GTA 6 Garage Tracker](https://github.com/Bigo47025/gta6-garage-tracker): log, scan and wishlist every vehicle

---

**Unofficial fan project, not affiliated with Rockstar Games or Take-Two Interactive.** Grand Theft Auto and related names are trademarks of their owners. No official art or logos are used. Code is under the [MIT License](LICENSE).
