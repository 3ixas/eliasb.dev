# Close inspection

`e2e/page-craft.spec.ts` holds every page to the small details a browser can measure, at 390 and 1440. Walk this list by eye before a visual change is published: it is what the spec cannot see. It came out of the inspection of 24 December 2026.

Open every page the change reaches (a shared part reaches all of them), on a phone and a laptop, in light and dark. Scroll to the foot, wait until nothing moves, then look at each object close up.

1. **Edges.** Is any object, tag or shadow sliced in a straight line? The spec finds boxes that clip a page's width, not a crop inside a framed picture or a drawing cut by its own canvas.
2. **Crops.** Does a cropped screenshot or reply end between lines, with nothing half covered?
3. **Lines over words.** Does a pin, string, stem, ruler line, slider handle or clip cross a number or a label? The spec compares words with words, and only the named objects in `clearances` with words.
4. **Two versions.** Does a new part look like the ones it sits beside? If it differs, is that deliberate and in DESIGN.md?
5. **Rhythm.** Are the gaps under neighbouring figures alike, and do a row of captions run to about the same number of lines?
6. **Optical edges.** Does large type look level with the text above it, whatever its box measures?
7. **Movement.** Watch each object arrive and be used. The spec reads the page at rest with motion off.

When something is found here that a browser could have measured, add it to the spec with the fix.

A spec failure that is deliberate is named in `e2e/support/page-craft.ts` with its reason (`frames`, `layered`), never skipped. A new object that stands beside words goes in `clearances`.
