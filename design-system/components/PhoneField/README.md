Phone input with a country-code button (navy ISO tag + dial code) joined to a left-to-right number field.

- `.phone-group` holds `.cc-btn` (`surface` fill, `.cc-iso` navy tag) and the `tel` input; the whole group takes the focus ring and invalid state.
- The number is always LTR, even in Arabic. Kuwait (KW) is the default; Gulf countries are pinned on top of the searchable pop-over list (`shadow-pop`, `radius-chip`).
- The consumer supplies the country list and validation (Kuwait: exactly 8 digits).
