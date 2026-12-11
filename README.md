# Parts Bin website

The site for [Parts Bin](https://github.com/PrintLab3D-Official/Part-bin), live at https://printlab3d-official.github.io/

Plain HTML, CSS and JavaScript for GitHub Pages. No build step and no framework.

- Release date, file addresses and checksum: `assets/js/settings.js`.
- `support.html`, `features.html`, `legal.html` and `printlab3d.html` forward old addresses to the new pages. Keep them, the app links to `support.html`.
- Nothing loads from another site. Fonts are in `assets/fonts` (SIL Open Font License), and the Content-Security-Policy on every page blocks anything else, including inline styles and scripts.
