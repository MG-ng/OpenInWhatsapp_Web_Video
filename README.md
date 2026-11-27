# OpenInWhatsapp_Web

By [MG-ng](https://github.com/MG-ng). Live at https://mg-ng.github.io/OpenInWhatsapp_Web/

Based on [Click to chat](https://github.com/TrianguloY/OpenInWhatsapp_Web) by TrianguloY, licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

Static site, no build step: open `index.html` (or serve the folder with any static web server).

## Pages

### Click to chat (`index.html`)
Open a WhatsApp chat with any number without saving it as a contact.
- Country picker kept in sync with the code you type; the last code is remembered.
- Paste anything: `+44 (0)7700 900-123`, `0044…` or a `wa.me` link is cleaned up and split into code + number.
- Live validation, optional prefilled message, Open (app / WhatsApp Web), Copy link, Share.
- Recent numbers (can be disabled), `?phone=…&text=…` URL parameters, dark mode.

### Group scanner (`group.html`)
Check the profile of every member of a large group.
1. Screen-record yourself scrolling through the group's participant list.
2. Drop the video (or screenshots) on the page. Frames are read with [Tesseract.js](https://github.com/naptha/tesseract.js) OCR **in the browser** — nothing is uploaded.
3. You get a list of every phone number (with the `~push name` when visible). Each one links to the chat in WhatsApp Web (or the app) so you can see the profile picture.
4. Opened numbers are marked as checked, with progress, filters, search, and an **Open next unchecked** button (shortcut `N`). Progress is kept in localStorage, so you can continue later.

Extras: likely OCR misreads are flagged, numbers can be added/removed manually, export as CSV, option to reuse one browser tab for all chats.

Note: members saved in your contacts show their name instead of a number, so they can't be detected.

## Files
- `index.html`, `group.html` — the pages
- `common.js` — shared helpers (storage, country codes, links)
- `style.css` — shared styles (light/dark)

You can improve the page either by an issue/comment or by a pull request, all help is welcomed.
