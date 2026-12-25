# Text Lens

Compare two drafts and preview whitespace cleanup locally. Plain HTML, CSS and JavaScript, released under the [MIT license](LICENSE).

## Use

Keep index.html, style.css, core.js and app.js together. Open **index.html** directly in a recent browser with Intl.Segmenter and native dialog support. No server, installation or internet connection is needed.

1. Paste the original and revision, or choose **Try an example** for English and Hindi. To edit a single draft, choose **Copy to revised**.
2. Read **Changes**. Struck-through text was removed. Underlined text was added. Turn on **Show whitespace** to reveal ordinary spaces (·), tabs (⇥) and line breaks (↵). These symbols are visual aids only.
3. Choose a cleanup and select **Preview cleanup**. Cancel or press Escape to leave the draft alone. **Apply to revised** changes only the revision.
4. **Undo cleanup** restores the previous revision. It asks before discarding subsequent typing. Up to 20 cleanup snapshots are kept. Clearing, loading the example or copying over the revision resets history.
5. **Copy text** and save the revision elsewhere before leaving. If clipboard access is blocked, use your device’s Copy command on the selected text.

Trim line edges removes ordinary spaces and tabs at line boundaries. Collapse extra spaces converts runs of two or more ordinary spaces or tabs to one space, including indentation. Reduce blank lines reduces three or more consecutive line breaks with optional intervening spaces or tabs to two. Review carefully for code, poetry and tables.

## Privacy

The app makes no network requests, contains no tracking and writes no draft data to browser storage. It processes text in memory and writes to the system clipboard only when you choose Copy text. Clear both resets the drafts and history but cannot securely erase memory or clear your clipboard. Browser session restoration, extensions, input methods and clipboard sync can retain or transmit text independently. Spellchecking is disabled on both editors.

## Limits

- Plain text only. Browser text fields normalize line endings to LF. Formatting from rich text is lost.
- Browser Intl.Segmenter with the English locale handles mixed scripts. Words are word-like segments, including numbers. Characters are grapheme clusters, including whitespace. Boundaries can vary by browser and language.
- Matching is case-sensitive and compares exact Unicode sequences. Visually identical spellings can differ. A replacement counts as a removal and an addition. Whitespace, emoji and punctuation can change without affecting word totals.
- A weighted longest common subsequence aligns words and other tokens. Repeated or moved passages can have multiple valid alignments. Beyond two million table cells after matching the common ends, the changed middle is shown as a block replacement. This can inflate totals. Very long drafts may slow or freeze the tab. Work in sections.
- Screen readers vary in how they announce inserted and deleted text. The summary reports word totals only.

## Test and contribute

With Node.js 24, run `node --test --test-isolation=none core.test.js` from this folder. Node is only needed for tests.

For UI changes open index.html offline, try the bilingual example, toggle whitespace, preview Collapse extra spaces, cancel, apply and undo. Check keyboard navigation, narrow screens, zoom and clipboard fallback.

To contribute, describe the problem with synthetic sample text, expected output and browser version. Submit a focused patch or pull request with regression tests and manual checks. Keep the app dependency-free and offline. Never include private drafts in reports.
