# Changelog

## 0.0.2

### Added
- GitHub profile link (ChaimWieder) on the home page; `links` and `open github` in the prompt.
- Projects section on `work.html`: Windows-Zmanim with links to the repo and release 1.1.

### Changed
- Home page list renamed `links.list`; prompt help text says "profile links".
- `.ls` label column widened to 16ch so `windows-zmanim/` doesn't wrap.

## 0.0.1

### Added
- Pages: `index.html`, `about.html`, `work.html`, `forums.html` in a dark terminal-window layout.
- `assets/css/style.css`: shared dark theme, responsive down to 360px, reduced-motion respected.
- `assets/js/terminal.js`: interactive prompt on the home page (help, whoami, ls, cd, cat, links, open, neofetch, date, echo, history, clear), tab completion, command history.
- `assets/js/site.js`: reads `VERSION` and shows it in the footer.
- Forum profile links for iVelt, JTech Forums, and YidTish.
- Meta CSP on every page, `rel="noopener noreferrer"` on all external links.
- `docs/TECHNICAL.md`, `docs/USER_GUIDE.md`.
