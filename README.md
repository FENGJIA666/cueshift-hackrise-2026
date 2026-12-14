# CueShift

A local timing editor for teachers preparing short captioned clips.

[Open the app](https://fengjia666.github.io/cueshift-hackrise-2026/) · [Watch the screen recording](https://fengjia666.github.io/cueshift-hackrise-2026/demo.mp4) · [Read the four slides](https://fengjia666.github.io/cueshift-hackrise-2026/pitch.pdf)

## Run it locally

Download and extract the repository ZIP. Open index.html in a modern desktop browser with Intl.Segmenter support. Keep the other files in the same folder. There are no packages to install, accounts to create or API keys to provide. If your browser restricts local scripts, start a local web server from this directory with `python3 -m http.server 8080 --bind 127.0.0.1` and visit <http://127.0.0.1:8080/>.

## Nine seconds in Buoy Bay

1. Click **Original**. Each striped cue has 27 characters and only one second on screen. The example target is 15 characters per second, so each needs 1,800 milliseconds. Their combined shortfall is 1,600 ms.
2. Try **One pass**. Extending each rushed line into the next one reduces the shortfall to 200 ms.
3. Choose **Adjusted**. The shared cuts now fall at 1.8, 3.6, 5.1 and 6.9 seconds. The shortfall is zero. All five captions still fit in nine seconds.
4. Lock the end of cue 1 at its original 2.6 seconds. Cue 3 now needs another 167 ms. Release the lock, select a timing and choose **Export SRT**.
5. Try **Open SRT** with the file you just saved. Imported text plays against a silent backdrop. The sample SRT is also available separately as bay.srt.

Click a cue to seek. The scrubber accepts arrow keys. **Reset** restores the silent sample. All processing stays in this tab. Reloading clears your edits. Locks are editing controls and are not stored in the exported SRT.

## Which cut should move?

A cue has a reading budget in integer milliseconds, calculated as the ceiling of 1,000 times its character count divided by the rate. Shortfall is the positive difference between this budget and its duration. Characters are grapheme clusters as segmented by the runtime, including spaces and punctuation. A line break contributes one space. The displayed rates are rounded to one decimal. Exclamation marks use the full comparison.

The first and last edges, gaps and locked cuts stay fixed. Other boundaries move up to the selected limit in 100 ms increments relative to each original cut. A timestamp ending in 050 ms therefore stays on that offset. Durations must remain positive. The text is never rewritten.

The one-pass baseline chooses each end with the smallest current shortfall, then the smallest absolute move, keeping the next original end feasible. It never looks beyond the next cue.

The dynamic program in engine.js keeps the best path to each candidate end position. Future costs depend only on that position. Each transition adds this cue's missing milliseconds, its above-target indicator and the absolute movement of the end cut. The program minimizes these three totals in that order. Ties keep the first path visited, starting with zero and then alternating negative and positive offsets in increasing magnitude. With N cues and up to K positions per cut, the search takes O(N K²) time and O(N K) space including backtracking. K is at most 21.

## Inputs and limits

Use plain UTF-8 SRT up to 128 KiB with consecutive numbers starting at 1, one blank line between cues and timestamps formatted like `00:00:00,050 --> 00:00:02,050`. Use either LF or CRLF throughout. Up to 200 cues, two lines per cue and 48 graphemes per line are supported. Overlapping times, markup, angle brackets and common control codes are rejected. Leading byte-order marks and accepted cue text and newlines survive export. A file contains timings and text only.

The rate is an editing preference. This app has no access to speech, video cuts or classroom feedback. Check sync and readability against your own media before publishing. Text segmentation can vary with runtime Unicode versions. Long lines can wrap in the preview. The app does not measure reading comprehension or certify accessibility.

## Reproduce the checks

Run `node checks.cjs` with Node.js 20 or newer from this directory. The suite independently enumerates feasible timestamp assignments for 10,000 small seeded timelines, checks ties and exact scores, and tests malformed input, gaps, Unicode, mixed locks and import/export. The adjusted result matched exhaustive search for every generated timeline. Its ordered score improved on one pass in 4,830 cases. This count depends on the generator.

One deliberately impossible clip has three one-second cues containing 30, 30 and 5 characters. At 20 per second they need at least 3,250 ms. The best reachable shortfall is 250 ms, or 500 ms with the first cut locked and 1,000 ms with the second locked instead. A fixed three-second clip cannot meet every budget.

## Credits

Team CueShift, solo entry by FENGJIA666 for HACKRISE ’26. OpenAI Codex created the software, artwork, sample captions, tests, documentation, slides and screen recording. Anthropic Claude challenged the timing assumptions and proposed stress cases. All illustrative content is original. The app uses HTML, CSS, JavaScript, Canvas, browser APIs and system fonts. Testing and production used Node.js, Playwright, Chromium, Python, Poppler and FFmpeg. GitHub Pages hosts the app. The demonstration is a silent browser recording with English captions.
