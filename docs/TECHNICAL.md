# Technical documentation

## Requirements

Any static file host or web server. No build step, no runtime, no database. Pages work when opened directly from disk too; the only difference is that the footer version (loaded with `fetch`) stays blank, because browsers block `fetch` on `file://`.

## Structure

```
index.html  about.html  work.html  forums.html
VERSION  CHANGELOG.md  README.md
assets/
  css/style.css     all styles, design tokens in :root
  js/site.js        footer version loader
  js/terminal.js    home-page prompt
  favicon.svg
docs/
```

All paths are relative, so the site works at a domain root or in a subdirectory. Filenames are lowercase; reference them with exact case.

## Running locally

Any static server works. Examples (pick whatever is installed):

- Python: `python3 -m http.server 8080` in the project folder
- Node: `npx serve .`
- PHP: `php -S 127.0.0.1:8080`

Or open `index.html` in a browser.

## Deploying

Copy the project files (not `.git`) to the web root or any subfolder of it.

## Security

- Every page carries a meta Content-Security-Policy: scripts, styles, images, and fetches from the same origin only; no inline script or style; `base-uri 'none'`, `form-action 'none'`. Do not add inline `<script>`, `<style>`, or `style=""` attributes; they will be blocked.
- External links use `target="_blank" rel="noopener noreferrer"`; the referrer policy is `no-referrer`.
- `terminal.js` writes all output with `textContent`; nothing typed into the prompt is parsed as HTML. Commands are looked up with `hasOwnProperty` on a fixed table. `cd` only navigates to a fixed list of local pages. `open` only opens `https://` links taken from the page.
- Meta tags cannot set `frame-ancestors`, `X-Content-Type-Options`, or HSTS. Set these as real response headers on the server (examples below). Enable HTTPS and HSTS only when the site is actually served over HTTPS.

### Response headers

Nginx:

```nginx
add_header X-Content-Type-Options "nosniff" always;
add_header Referrer-Policy "no-referrer" always;
add_header Content-Security-Policy "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'" always;
# Only when serving over HTTPS:
# add_header Strict-Transport-Security "max-age=31536000" always;
```

Apache (`mod_headers`):

```apache
Header always set X-Content-Type-Options "nosniff"
Header always set Referrer-Policy "no-referrer"
Header always set Content-Security-Policy "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'"
```

IIS (`web.config`):

```xml
<configuration>
  <system.webServer>
    <httpProtocol>
      <customHeaders>
        <add name="X-Content-Type-Options" value="nosniff" />
        <add name="Referrer-Policy" value="no-referrer" />
        <add name="Content-Security-Policy" value="default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'" />
      </customHeaders>
    </httpProtocol>
  </system.webServer>
</configuration>
```

Other static hosts: use their header settings with the same values.

## Editing content

- Page text lives in the four `.html` files. Keep the structure: a `.cmd` line (the prompt plus command), then its output.
- Profile links: edit the `<a data-forum="...">` links in `index.html` (forums and GitHub) and the forum entries in `forums.html`. The home-page prompt (`links`, `open`) reads its links from `index.html`, so the URLs on the home page are the ones the prompt uses. The `data-forum` value must be 1 to 12 lowercase letters and the URL must start with `https://`.
- Prompt files (`motd.txt`, `principles.txt`): edit the `FILES` table in `assets/js/terminal.js`. Keep them in step with the text on the pages.
- Add a command: add `commands.name = function (args) { ... }` in `terminal.js` and a line in `help`. Output only through `line()` (uses `textContent`).
- Add a page: copy an existing page, add it to the `<nav class="tabs">` of every page, and add it to `PAGES` and `DIRS` in `terminal.js`.
- Colors and fonts: change the variables at the top of `assets/css/style.css`. The font is the visitor's system monospace font; no web fonts are loaded.
- Language: UI text is English. Input in other scripts (for example Yiddish) works in the prompt, and `dir="auto"` handles right-to-left text.

## Versioning

`VERSION` holds the version; the footer displays it. `0.0.x` until the first basic beta (`0.1.0`). Each version has an annotated git tag `vX.Y.Z`.

## Known limitations

- The footer version needs the site to be served over HTTP(S).
- The `reveal` animation on the home page runs once on load and is skipped when the visitor prefers reduced motion.
