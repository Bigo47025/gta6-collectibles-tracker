<div align="center">

<a href="https://bigo47025.github.io/gta6-collectibles-tracker/"><img src="docs/hero.png" alt="GTA 6 Collectibles Tracker screenshot" width="100%"></a>

# GTA 6 Collectibles Tracker

**Track every sourced GTA 6 collectible with progress rings, filters, missable warnings and a next-best-grab planner.**

<a href="https://bigo47025.github.io/gta6-collectibles-tracker/"><img alt="Live demo" src="https://img.shields.io/badge/Live_demo-open-f472b6?style=for-the-badge&logo=githubpages&logoColor=white"></a>
<img alt="JavaScript" src="https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black">
<a href="LICENSE"><img alt="MIT License" src="https://img.shields.io/badge/License-MIT-3fb950?style=for-the-badge"></a>

### [Open the live app →](https://bigo47025.github.io/gta6-collectibles-tracker/)

[![CI](https://github.com/Bigo47025/gta6-collectibles-tracker/actions/workflows/ci.yml/badge.svg)](https://github.com/Bigo47025/gta6-collectibles-tracker/actions/workflows/ci.yml)

</div>

**Every collectible in Leonida, one clear plan.** Tick things off, see what still counts toward 100%, catch the missables before they vanish, and let the tracker suggest the smartest thing to grab next.

**[Open the live tracker](https://bigo47025.github.io/gta6-collectibles-tracker/)** (works on a phone)

## Features

| Area | What you get |
| --- | --- |
| **Overview** | A progress ring per category, your overall count, and bars for each collectible **100% target** with a marker at the number the game asks for (for example 100 of 125 flamingos). |
| **Next best grab** | Up to five ranked suggestions with a **Show me** button that jumps to the filtered list. It puts missables first (based on the chapter you say you're in), then sets that need every single item, then the card set closest to complete, then the area with the most unfound items that still count. |
| **Checklist** | 797 named items: search, and filter by category, area, found or not, missable only, and counts for 100%. Big tick buttons, per-item notes, and card-set chips that show how close each set is. |
| **My items** | Counters for sets whose locations aren't fully mapped yet (flamingos, underwater discoveries, styles and more), plus your own custom items and categories. |
| **Backup** | Export or import your progress as JSON. It saves automatically in `localStorage`, with no account and no server. |

<p>
<img src="docs/screenshots/targets.png" alt="100% target bars with markers" width="49%">
<img src="docs/screenshots/checklist.png" alt="Card checklist with set chips" width="49%">
</p>
<p><img src="docs/screenshots/mobile.png" alt="Phone layout of Next best grab" width="32%"></p>

## How it works

### What's confirmed and what isn't

The game launched on **November 19, 2026**. This tool only lists what public guides have confirmed, and it says so in the app when something isn't.

| Status | Categories |
| --- | --- |
| **Fully listed by name and area** | 480 collectible cards (18 sets), 108 WAiNK scans (landmarks, curiosities, sculptures, Peewees billboards, No Flusher tags), 112 Ahol street art pieces, 5 1010 murals, 7 book swaps, 18 meditations, 5 playlist posters, 16 Wyman's car entries (Ultimate Edition) |
| **Partly listed, the rest unconfirmed** | Magazines, books & comics (26 of 27 named), cocaine flamingos (8 of 125 mapped), luxury watches and styles (4 of 79), underwater discoveries (count only, 33) |
| **Disputed** | Kenton's Treasures: the 100% list shows 7 sets, while guides name 6 to 8 dive sites. All 8 named sites are listed. |

- Category totals come from the in-game Progress menu as reported by two guides, which agree.
- **Missable** flags come from source notes: magazine copies that disappear after Chapters 1, 2 and 3, the Chapter 1-only meditation, and the 1010 murals that PowerPyx marks missable.
- Locations are given **by area only**. All descriptions are written fresh for this project. Open the source guides for exact spots.

### Data

Everything lives in [`data/collectibles.json`](data/collectibles.json), so updating it is just a data change:

```json
{ "id": "cards-angel-cienfuegos-pink", "cat": "cards", "name": "Angel Cienfuegos (Pink)", "set": "Vice City Flamingos", "area": "Abismo Key" }
```

Categories carry `total`, `listed`, `need` (for 100%), `countStatus` and a `listNote` that explains any gap.

### Related

- [GTA 6 Completion Planner](https://github.com/Bigo47025/gta6-completion-planner): the full 100% checklist and an "I have 45 minutes" session planner
- [GTA 6 Garage Tracker](https://github.com/Bigo47025/gta6-garage-tracker): log, scan and wishlist every vehicle

---

**Unofficial fan project, not affiliated with Rockstar Games or Take-Two Interactive.** Grand Theft Auto and related names are trademarks of their owners. No official art or logos are used. Code is under the [MIT License](LICENSE).

## Tech

- JavaScript
- JSON data
- No build step, no framework, no server: static files on GitHub Pages

## Run locally

```sh
git clone https://github.com/Bigo47025/gta6-collectibles-tracker.git
cd gta6-collectibles-tracker
```

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

It's plain HTML, CSS and JavaScript. The page has no runtime dependencies.

## Tests

The smoke test needs Node.js 20 or newer and Google Chrome. GitHub-hosted runners already include Chrome.

```sh
npm ci
npm test
```

The test serves this folder, opens it in headless Chrome, and checks that the page loads, the console has no errors, and a ticked collectible is still marked after a reload. The [CI workflow](.github/workflows/ci.yml) runs that command on every push and every pull request. The badge at the top links to the latest result.

## Project structure

```text
gta6-collectibles-tracker/
├── .github/workflows/ci.yml  # smoke test on every push and pull request
├── assets/
│   ├── css/  # styles
│   │   ├── styles.css
│   │   └── theme.css
│   └── js/  # app code
│       └── app.js
├── data/  # data files the app reads
│   └── collectibles.json
├── docs/
│   ├── screenshots/  # screenshots used in this README
│   │   ├── checklist.png
│   │   ├── mobile.png
│   │   ├── overview.png
│   │   └── targets.png
│   ├── hero.png  # README hero image
│   └── social-preview.png  # 1280×640 link preview image
├── tests/smoke.test.js  # page load, quiet console, saved progress
├── index.html  # the page (GitHub Pages serves it from the repo root)
├── LICENSE  # MIT
├── package.json  # npm test only; the page does not use it
├── README.md
└── ROADMAP.md
```

## Credits and sources

### Sources

- [GTA VI Field Guide: every collectible set](https://gtafieldguide.com/guides/collectibles/): item names, areas and missable notes (page checked Nov 23, 2026)
- [PowerPyx: GTA 6 Collectible Guide (Progress Database)](https://www.powerpyx.com/gta-6-collectible-guide-progress-database/): category and set counts, cross-check
- [GTABase: GTA 6 100% Completion Guide](https://www.gtabase.com/articles/gta-6/gta-6-100-completion-guide-interactive-checklist): 100% targets
- [Rockstar Games: Grand Theft Auto VI out now](https://www.rockstargames.com/VI/out-now): release date and platforms

All of them were read on December 6, 2026.

## License

Released under the [MIT License](LICENSE).
