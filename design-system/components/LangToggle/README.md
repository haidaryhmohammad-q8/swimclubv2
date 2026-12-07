Navy-outlined pill in the header that switches between Arabic (RTL) and English.

- Markup: `<button class="lang-toggle" aria-label="Switch language"><span aria-hidden="true">🌐</span> <span>English</span></button>`.
- The label names the language you switch **to**, written in that language.
- Hover fills `navy` with white text. 38px tall.
- The consumer swaps `lang`/`dir` on `<html>` and re-renders strings.
