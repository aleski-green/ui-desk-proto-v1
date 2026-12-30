# ui-desk-proto-v1

The Sapiens4 messenger desktop UI prototype.

- `index.html` shows one board. The theme (Mochi light, Mochi dark,
  Glass light, Glass dark) is picked inside the prototype: avatar in the
  bottom left corner, then profile, then theme.
- `Main.dc.html`, `MainDark.dc.html`, `Glass.dc.html`, `GlassDark.dc.html`
  are the four boards, one per theme.
- `support.js` is the runtime the boards need.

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
