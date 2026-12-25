# justqr

justqr is a small installable QR reader for GitHub Pages. It supports English and Hungarian, reads camera frames and selected photos locally, and never opens decoded links without an explicit user action.

## Features

- Static HTML, CSS and vanilla JavaScript; no build step or runtime network dependency.
- Locally vendored jsQR decoder (`vendor/jsQR.js`, Apache License 2.0).
- Camera access begins only after pressing **Scan QR code**. The app prefers the rear camera and offers a camera selector when multiple cameras are available.
- Select a photo to decode it on-device.
- Displays QR data as text. It offers **Open link** only for `http:` and `https:` URLs and opens them in a new tab after the user activates the link.
- English and Hungarian are selected automatically from browser language preferences. Other languages fall back to English.
- The language can be changed from the header and is remembered on the device. The theme follows the system by default; the header control can apply a saved light or dark override and return to the system setting.
- The app mark, favicon, launcher icon, and Apple touch icon use the supplied local PNG asset.
- Light and dark themes follow the operating system. There are no ads, analytics, accounts, remote QR requests, or scan history.
- The service worker caches the app shell and decoder for later offline use.

## Local use

Serve this folder over HTTP or HTTPS. Camera access generally requires HTTPS, with `localhost` treated as a secure development context by browsers. For example, if Python is already installed:

```sh
python -m http.server 8000
```

Then open `http://localhost:8000/`. There is no install or build step.

## Install

- **Android:** Chrome can show the in-app install button when it exposes `beforeinstallprompt`; the browser menu is the fallback.
- **iPhone and iPad:** Open in Safari, tap Share, then choose Add to Home Screen.
- **Other supported browsers:** Use the browser's install or add-to-home-screen menu when available.

## License

Project code is MIT licensed. The vendored jsQR decoder is separately licensed under Apache License 2.0; see `vendor/JSQR-LICENSE`.
