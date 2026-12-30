# ui-desk-proto-v1

The Sapiens4 messenger desktop UI prototype.

- `index.html` shows one board. The theme (Mochi light, Mochi dark,
  Glass light, Glass dark) is picked inside the prototype: avatar in the
  bottom left corner, then profile, then theme.
- `Board.dc.html` is the shared template. `board.js` contains the component
  logic and `board.css` defines the four theme palettes and shared styles.
  Edit these files once for all desktop and mobile views.
- The four original theme pages redirect to the shared board and preserve
  profile links. The main app loads the shared board directly.
- `support.js` is the bundled runtime. `mobile.html` is the separate design
  preview. The main app uses `responsive.js` and `responsive.css` on mobile.

## Open it

Serve the folder and open it in a browser (the files do not work when
opened straight from disk):

```sh
python -m http.server 8765 --bind 127.0.0.1
```

Then open <http://127.0.0.1:8765/>.

The URL tracks the open view and controls. A final `theme` parameter is optional. Copy the address bar
to link to a view, or use Back and Forward. See [the URL reference](ROUTES.md).
Run `node tests/routes.cjs` from this directory to check route restoration.
