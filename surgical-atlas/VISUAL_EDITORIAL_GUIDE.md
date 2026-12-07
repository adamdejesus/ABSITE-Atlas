# Visual-first editorial standard

The Learn tab presents the polished ChatGPT-derived mnemonic first. Reconstructed vector diagrams and editable mnemonic rows appear before the teaching explanation. Original source photographs and board transcriptions are kept in Source images; Quiz retains stable question IDs. Edit notes links directly to the JSON record.

Edit the `primaryRows` list and `cue` field in `content/topics/<id>.json`. Each row contains `cue` and `meaning`. `photos` is an ordered list of reference filenames, not primary artwork. Existing specialized SVG drawings are in `src/app.js` (`simpleFigure`, `extraFigure`, and the staging figure functions). New cards require at least one visual row and one recall question. Rebuild with `python3 build.py`.

The earlier assistant outputs are not all available verbatim; the current visual assets are reconstructed, not exact screen captures. The existing cropped reference boards are used in this deployable version, with shared boards intentionally linked to multiple cards. The 33 original topics retain their master checklist order; bonuses and organ pages are separate. Clinical content is an educational draft; source fidelity is not independent peer review.
