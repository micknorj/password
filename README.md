# Password Generator

Generate passwords in your browser with Web Crypto. Choose a length, quantity and character sets, and optionally supply a fixed prefix or custom symbols. Each selected usable set contributes at least one character. Length counts Unicode code points, including the prefix.

[Open Password Generator](https://micknorj.github.io/password/) or open `index.html` locally. Generate up to 100 passwords at a time. Select a password to copy it, or use **Copy all**. Clipboard access depends on the browser and works best over HTTPS or localhost.

Passwords and settings stay in the page’s memory. The app makes no network requests with your data. GitHub Pages may process standard connection information when it serves the site.

Source lives in `src/`. Run `node --test` for generation and randomness regression checks. Use the local layout below to test custom symbols and copying in the browser. No build is required.

Part of Mick’s Tools. Released under the [MIT License](LICENSE).

## Shared styles

Keep [design](https://github.com/micknorj/design) beside this folder. Open `index.html` directly or serve only this site’s public files under `/password/` and the shared CSS under `/design/src/`. GitHub Pages serves the same live styles without a fallback and may process ordinary connection data. The page sends no referrer. After resources load, the open tab works offline.
