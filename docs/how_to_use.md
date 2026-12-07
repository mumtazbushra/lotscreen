# How to use the lot-screening worksheet

For the person at the bench or on the production floor.

## Before the first use

- Ask your laboratory lead whether the screening method has been validated for this food and this element, and what the two cut-offs are. Write them here:

  | Food | Element | Lower cut-off (ppb) | Upper cut-off (ppb) | Validation report and date |
  |---|---|---|---|---|
  | | | | | |

- If there are no validated cut-offs, you can still use the worksheet to look up the action level and keep a record, but it will not tell you a lot can be released.

## For each lot

1. Open `index.html`.
2. Choose the element and the food category. Check that the category matches the product label.
3. Type the lot ID, the product name and the screening result in ppb.
4. Type the two cut-offs if you have them.
5. Press **Assess result** and read the coloured box.
   - **Green, below action level:** the screen does not call for confirmation of this lot. Your plan's routine confirmation schedule still applies.
   - **Amber, near action level:** hold the lot. Send a sample for the reference test.
   - **Red, likely exceedance:** hold the lot. Send a sample for the reference test and tell your supervisor, so the ingredients in this lot can be checked.
   - **Grey:** no cut-offs were entered. The result is information only.
6. Press **Add to record**.

## At the end of the shift

Press **Export CSV** and save the file where your records are kept. The page stores records only in this browser on this computer.

## Remember

- A screening result is never reported as a regulatory finding. Only the reference method does that.
- A level marked DRAFT is a proposal, not a limit in effect.
- If something looks wrong, such as a result far from what you expected or a blank that reads high, stop and ask before recording.

## Reviewing the record

Once a month, export the record from the worksheet and open `summary.html`. Choose the exported file. Check the number of lots that need confirmation against the confirmations you actually sent, and look at the products flagged most often. Print the summary and file it with the record.
