# lotscreen

Two offline pages for small and mid-sized food processors and laboratories:

1. **The lot-screening worksheet** (`index.html`): pick the food category, enter a screening result for lead or cadmium, see the FDA action level with its source, and keep a record of what was done with the lot.
2. **The record summary** (`summary.html`): open an exported record and see how many lots fell in each class, which products were flagged most often, and how many confirmations are owed.

It runs in any web browser, needs no installation and no internet connection, and sends nothing anywhere. Records stay in the browser on the computer where they were entered until you export them.

> **Status: a worksheet, not a test.** lotscreen does arithmetic and keeps a record. It is not an analytical method and not an FDA tool, and it has not been reviewed or endorsed by the U.S. Food and Drug Administration or any other body. It does not replace confirmation by the reference method (ICP-MS) or any testing that the law requires for a product.

## Use it

1. Download this repository and open `index.html` in a browser. That is all.
2. Choose the element and the food category. The page shows the action level, whether the guidance is **final** or a **draft**, what it applies to, and a link to the FDA source.
3. Enter the lot ID and the screening result in ppb.
4. If your laboratory has validated its screening method against the reference method for this food and element, enter the two cut-offs from that validation. Otherwise leave them empty.
5. Press **Assess result**, then **Add to record**. Use **Export CSV** to save the record.

## What the page tells you

With validated cut-offs entered:

| Screening result | Class | What the page says |
|---|---|---|
| below the lower cut-off | below action level | this result does not trigger confirmation |
| from the lower cut-off up to the upper cut-off | near action level | hold the lot and confirm by the reference method |
| at or above the upper cut-off | likely exceedance | hold the lot, confirm by the reference method, review the ingredients |

Without cut-offs, the page never supports releasing a lot. It reports the result as a percentage of the action level and says that, with no validation behind it, the result is information only.

The page refuses a lower cut-off that is above the action level, because a cut-off from a validation study should not sit above the level it protects.

## Review the record: the summary page

Open `summary.html`, then choose a record file exported from the worksheet, or press **Use the records saved in this browser**. The page shows:

- the number of lots, the number and share flagged (*near action level* or *likely exceedance*), and the number needing confirmation;
- counts by class, by element, by product (most flagged first) and by month;
- the five highest results as a percentage of the action level.

Use it for a monthly or quarterly review of the screening programme. The page counts what is in the file; it does not judge whether a lot is safe. Press **Print this summary** to keep a copy.

## Where the cut-offs come from

lotscreen does not supply cut-offs. They have to come from a validation study on your own instrument, matrices and procedure: paired screening and reference results on the same samples, with the false-negative rate at the action level stated. The companion project **screenval**, by the same author, computes cut-offs and error rates from such paired results.

## The action levels

`data/action_levels.json` is the single source for the levels shown. On the date printed in that file it contained:

| Element | Guidance | Status | Levels (ppb) |
|---|---|---|---|
| Lead | Action Levels for Lead in Processed Food Intended for Babies and Young Children (January 6, 2025) | final | 10: fruits, vegetables other than single-ingredient root vegetables, mixtures, yogurts, custards and puddings, single-ingredient meats. 20: single-ingredient root vegetables, dry infant cereals |
| Cadmium | Action Levels for Cadmium in Processed Food Intended for Babies and Young Children, draft guidance (docket FDA-2025-D-4023, October 2026) | draft | 10: fruits, vegetables other than single-ingredient carrots, mixtures. 20: yogurts, puddings and custards. 25: single-ingredient carrots, single-ingredient meats. 45: dry infant cereals |
| Lead | Action Levels for Lead in Juice, draft guidance (docket FDA-2019-D-5609, April 2022) | draft | 10: apple juice. 20: other single-strength juices and juice blends |

Draft levels are proposals and can change or be withdrawn. Arsenic and mercury are not included in this version. Check the linked FDA page before relying on any value, and please open an issue if a level here is out of date.

To change or add a level, edit `data/action_levels.json` and run:

```
python tools/build_data.py
```

This checks the file and regenerates `data/action_levels.js` (used by the page) and `data/action_levels.csv` (for spreadsheets).

## Files

| File | Purpose |
|---|---|
| `index.html`, `style.css`, `app.js` | the worksheet |
| `summary.html`, `summary.js` | the record summary |
| `logic.js` | the decision rules, the CSV reader and the record counts, kept separate so they can be tested |
| `data/action_levels.json` | the action levels and their sources |
| `templates/lot_screening_record.csv` | a blank record sheet with the same columns as the export, for paper or spreadsheet use |
| `tests/tests.html` | open in a browser to run the tests |
| `docs/how_to_use.md` | a one-page guide for staff |

## Tests

Open `tests/tests.html` in a browser. Every line should say PASS.

## Citing

See [CITATION.cff](CITATION.cff).

## Licence

MIT. See [LICENSE](LICENSE). The action levels themselves are published by the U.S. Food and Drug Administration; this repository only compiles them.

## Acknowledgement

The code was written with the help of an AI coding assistant. The author reviewed it and is responsible for its content.
