# Tools

Small reusable tools for Developer & Artist.

Open `/tools/` on the site to see the list. The tool list page uses the main
site files: shared `../style.css`, `../script.js`, the Mascot favicon, and
`../assets/fonts/`. Each tool has its own folder with its own `index.html`,
stylesheet, script, favicon, font files, README, and instructions. The
"Download .zip" button on each card downloads a zip of that tool. The
MusicHub zip has `index.html` at the top, ready to upload to itch.io as a
playable HTML5 file. The Devlog zip also has `index.html` at the top with
its files ready to edit or upload.

Every tool finds its own files on page load. No script is needed to see new
music or new posts. On a static host that cannot list folders (for example
itch.io), add the file names to the tool's `.txt` list (`music/tracks.txt`
or `post/posts.txt`) so the page can find them.

## Default look

Everything under `/tools/` uses the HungerMonster design system by default.
The default favicon for the standalone tools is the HungerMonster Mascot (`favicon.png`). The tool list page uses
the same design system colors, font, and Mascot favicon from the site root. The downloaded
copy keeps this default look until the user changes it by hand.

Before you publish your copy, you must change the favicon (`favicon.png`),
the artwork/icon image (`cover.png` in MusicHub), and the colors (see
`LICENSE.md` section 4). You do not have to credit HungerMonster or link
back, but doing so is appreciated. Do not claim the original tool or code
as your own work. The font is not part of the licence copyright. You can
keep Pixelify Sans or change it; the font license and copyright notice are
in `fonts/OFL.txt`.

## Change the font

The default font is Pixelify Sans. Each tool has its own `fonts/` folder and
two `@font-face` blocks at the top of its CSS file. The `--font` line in
`:root` sets the font:

```css
--font: "Pixelify Sans", "Courier New", monospace;
```

To use a font that is already on the computer, change the `--font` line.
To use your own font file, put it in `fonts/`, change `font-family` and
`src` in the `@font-face` blocks, and set `--font` to your font name.
Each tool README and INSTRUCTIONS file has the same tutorial.

## Tool list

| Tool | Folder | Zip | Live preview |
| --- | --- | --- | --- |
| MusicHub (simple centered player for itch.io projects, fits phone/mobile) | `tools/musichub/` | `tools/musichub/musichub.zip` | `/tools/musichub/` |
| Devlog | `tools/devlog/` | `tools/devlog/devlog.zip` | `/tools/devlog/` |

## Files in this folder

```
tools/
├── index.html   Tool list page (uses ../style.css and ../script.js)
├── README.md    This guide
├── musichub/    MusicHub tool folder
└── devlog/      Devlog tool folder
```

The tool list data (`TOOLS`) lives in `script.js` at the site root.

## License

Every file in `/tools/` is free to use under the /tools/ exception in
`LICENSE.md`. If you publish a copy, you must change its favicon
(`favicon.png`), artwork/icon image (`cover.png` in MusicHub), and colors.
You do not have to credit HungerMonster or link back, but doing so is
appreciated. The font is not part of the licence copyright.
