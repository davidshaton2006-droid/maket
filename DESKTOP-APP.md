# Maket Workspace for Windows

The desktop application is a thin Electron shell around the existing published web application:

- https://davidshaton2006-droid.github.io/maket/

The web application's HTML, CSS, JavaScript, animations, routes, authentication and Supabase integration are not copied, rewritten or modified by the desktop wrapper. The window loads the same hosted web application as a browser.

This approach intentionally requires an internet connection and the GitHub Pages site to be available. It keeps the desktop experience aligned with the live web version instead of creating a second, potentially divergent implementation.

## Build

```bash
npm install
npm run dist:win
```

The Windows x64 NSIS installer is written to `release/`.

A GitHub Actions workflow named **Build Windows installer** can also be started manually. Its downloadable artifact is named **Maket-Workspace-Windows-Setup**.