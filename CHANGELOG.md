# Changelog

## [Unreleased]

## [1.3.3] - 2026-12-30

- Keep the inbox and reading pane independently scrollable during page translation. Long subjects stay within the list width.
- Let translated messages in same-origin, non-scrolling frames grow to their last paragraph. Refit on content and width changes and release temporary styles when restoring the original or switching messages.

## [1.3.2] - 2026-12-04

- Page translation: on Google Search result titles (and other layouts that flip a block and flip the title back with `scaleY(-1)` to reorder lines), the translation now reads upright and sits below the title, instead of being drawn upside down above it (#37).

## [1.3.1] - 2026-11-26

- PDF: "Open this PDF in DualLens" rereads the open PDF inside its own tab, with that tab's sign-in state and the browser cache, so PDFs behind a login, without a .pdf suffix or after a redirect open reliably; the same tab switches to the reader and Back returns to the browser's viewer. InPrivate/incognito sources open a separate reader without reading-session persistence or translation caching and must be reopened after refresh.
- PDF: Alt+A (and, in Chrome, the page menu "Translate page / Show original") on a PDF in the browser's built-in viewer switches to the reader and starts translating; previously nothing happened. Tabs whose address the browser hides are left untouched.
- PDF: refreshing the reader, or going Back and Forward, keeps the document (local reading sessions: up to three, 64 MiB each, 24 hours, removed when the tab closes).
- PDF: when a PDF cannot be read, a new tab explains why and offers the local file picker; the original PDF tab is kept. The popup shows a single "Open this PDF in DualLens" action on PDFs instead of a restricted-page error, and no longer sends network probes.
- Page translation: on classic table-based forums (phpBB and similar), `nowrap` table cells such as "Page 1 of 23" and "[ 337 posts ]" keep their width instead of collapsing into a one-character vertical column, and their translations stay on one line (#33).
- Page translation: breadcrumb links ("Board index » English Forums » Main Forum") keep their translations inline on the same row instead of stacking each link on its own line (#33).

## [1.3.0] - 2026-11-08

- Add optional preset and custom page translation colors in Settings, with dark-page shades, a readability adjustment when a color is too faint on the page background, and instant updates to existing translations in the extension and userscript.
- Rename the Chinese extension name to "DualLens 双语对照翻译 · 沉浸式阅读".

## [1.2.1] - 2026-11-05

- PDF: without "Allow access to file URLs" (the default for store installs), a local PDF opens in the reader with an explanation and a file picker instead of failing; when the browser hides a local tab's address, the popup offers "Open a local PDF"; the reader links to the extension details page to turn on one-click opening.
- Add an optional local PDF file-access choice during extension setup, resume after opening extension details, and show current access in Settings.
- PDF reader: "Export PDF" and "Recognize text (local OCR)" open as dropdowns that float over the pages instead of growing the sticky toolbar; Escape closes them, as does a click on the toolbar or pages unless a job is running, and OCR closes its dropdown after recognizing the page.

## [1.2.0] - 2026-11-03

- Page translation: text that was never split into paragraphs (single line breaks, hard-wrapped text, very long blocks) is paired line by line or every few sentences, so translations no longer pile up after the whole block; restoring the page is still exact.
- New "By paragraph / By sentence" pairing choice in the popup (and userscript panel) and on the settings page; By sentence puts a translation after every sentence.
- Layout: preserve author line breaks in pre-wrap, pre-line and break-spaces text when releasing headline clipping.

## [1.1.1] - 2026-11-02

- Userscript: requests no longer time out instantly under Tampermonkey 5.5, which left every paragraph with only a retry mark; the deadline stays with DualLens.
- Userscript: built-in translation hosts are declared with `@connect`, so Tampermonkey stops opening a cross-origin approval tab for them; user-defined endpoints still ask once.
- Errors: when the script manager blocks, times out, cannot resolve or is refused a request, the error details say which.
- Build: the userscript builder decodes string literals directly instead of per-token VM calls that timed out on slow Windows runners.

## [1.1.0] - 2026-10-26

- PDF: export a bilingual PDF (side by side or translated pages only, any page range) with progress and cancel; scanned pages can be recognized with on-device OCR and translated; the reader now uses the monochrome design.
- Errors: every failure says what happened and what to do, with retry, open-settings and details actions; transient failures retry quietly; partial failures offer "retry these paragraphs"; repeated errors visibly refresh.
- One vocabulary and one async-feedback pattern across popup, settings, side panel, in-page UI and the userscript panel; side-panel clear, swap and Esc cancel; site-rule rename and delete; validated glossary import; Esc closes input-box overlays.
- Security: in-page features act only on trusted user input; translation requests no longer follow redirects and responses are capped at 4 MiB; expired PDF handoff data is purged.
- Userscript: subtitles, OCR and comic code load on demand from a second pinned resource, `duallens-features.js`; startup drops from 345 KB to about 320 KB.

## [1.0.0] - 2026-10-22

- Redesigned, quiet interface (monochrome, no boxed cards) in English and Simplified Chinese.
- Quiet defaults, device-local destination confirmation, on-demand permissions and bilingual settings.
- Page, selection, input, hover, PDF, subtitle and local image-text translation with configurable AI services.
- Separate extension/store and Android userscript distributions with reproducible offline checks.
- Custom AI services: a root base URL that serves a webpage is completed to `/v1` after a probe; clearer errors for webpages, unparseable replies, auth and 404; every settings action shows a busy state and a timestamped result.

## Earlier versions

Early releases developed paragraph translation and exact restoration, formatting preservation, provider configuration, machine-translation drafts and AI refinement, PDF translation, local OCR, captions, frame support and portable settings. These features now form the current universal browser translation product.
