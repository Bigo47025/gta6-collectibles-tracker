# Roadmap

Three improvements worth doing next. Each one follows from how the tracker works today.

## 1. Remember the checklist in the address bar

The hash only stores the tab name (`#checklist`, `#overview`, `#mine`, `#about`). Search, category, area, found status, "Missable only", and "Counts for 100%" live in memory and reset on refresh. **Show me** on Next best grab applies a filter and then sets the hash to `#checklist`, so a reload opens the default "Not found yet" list instead of the suggestion you just chose.

Store the active filters in the hash and read them back on load, so a refresh or a shared link reopens the same list.

## 2. Open again without a network

Startup always fetches `data/collectibles.json`. If that request fails, the page stays on "Could not load the collectibles data." Progress already lives in `localStorage`, but the list itself does not, so a phone that loaded the tracker once can still fail the next time it is offline.

After a successful load, cache the page, styles, script, and collectibles file so the next visit still renders. Keep the current error for a first visit that never received the file.

## 3. Jump from a 100% target into the checklist

Category rings are buttons: choosing one opens the checklist for that category. The 100% target cards above them are static. Each target already knows which categories it counts, and Next best grab already has a **Show me** action that applies a filter, but the target bars do not use it.

Make each target card open the checklist filtered to the items that still count toward that target.
