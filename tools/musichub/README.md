# MusicHub

A small, simple music preview player for itch.io projects (itch.io HTML5 pages
only). Listeners can play and preview every track before they download it.

The player is a simple centered card: a big round Play/Pause button, the
current track title with `00:00 / 00:00` time, a pill-shaped progress bar,
Prev / Next / Loop / Mute icon buttons, and a track list with a play button and
duration for each track. It follows the HungerMonster design system: card
background, colors, and the Pixelify Sans font. It fits a 512 x 512 itch.io
embed and works on phone and mobile because the card is responsive and centered.

The page finds the music files by itself on page load. You do not need to run
a script to see new tracks.

Default look: the tool uses the HungerMonster design system, the
Pixelify Sans font, and the HungerMonster Mascot favicon (`favicon.png`).
The colors are:

| Part | Color | CSS variable | JS key |
| --- | --- | --- | --- |
| Page background | `#14212e` | `--page-bg` | `COLORS.page` |
| Panel background | `#203a52` | `--panel-bg` | `COLORS.panel` |
| Panel hover | `#2c4d69` | `--panel-hover` | `COLORS.panelHover` |
| Text | `#fdf0dc` | `--text` | `COLORS.text` |
| Soft text | `rgba(253, 240, 220, 0.68)` | `--soft` | `COLORS.soft` |
| Accent | `#e3c3a3` | `--accent` | `COLORS.accent` |
| Accent text | `#14212e` | `--accent-text` | `COLORS.accentText` |

Before you publish your own copy, you must change the favicon (`favicon.png`),
the artwork/icon image (`cover.png`), and the colors. You do not have to credit
HungerMonster or link back, but doing so is appreciated. Do not claim the
original tool or code as your own work. See LICENSE.md section 4 in the
repository.

## Files

```
tools/musichub/
├── index.html        Page layout
├── playlist.css      Styles + @font-face + --font (default look)
├── playlist.js       Player logic + COLOR SEGMENT + CONFIG
├── cover.png         Artwork/icon image, 2048 x 2048
├── favicon.png       Page icon (default: HungerMonster Mascot). Replace it for your copy.
├── fonts/
│   ├── pixelify-sans-latin.woff2
│   └── pixelify-sans-latin-ext.woff2
├── music/
│   ├── tracks.txt    Optional titles + fallback file list
│   └── sample.wav    Default track (same as the home page track; replace it with your music)
├── README.md         This file
├── INSTRUCTIONS.md   Step-by-step workflow
└── musichub.zip      Upload package (index.html at the top)
```

`musichub.zip` holds all files at the top level, with `index.html` there too. You can
upload it directly to itch.io as a playable HTML5 file, or unzip it to edit
the files and zip them again.

## Features

- Simple centered card with a big round Play/Pause button, pill progress bar,
  icon controls (Prev, Next, Loop, Mute), and a track list with durations.
- Playlist or album name. Set `CONFIG.collection` in `playlist.js` to the name
  of your playlist or album, for example `"My Album"`. It shows as
  `MY ALBUM - 1 TRACK` above the track title. Default: `"Playlist"`.
- Track selector. Click a track to play it. Use Prev / Next to change tracks.
- Seek bar with current time and duration, loop toggle, and mute toggle.
- Works with one track: Prev and Next hide, and the track loops.
- Reads `.wav`, `.mp3`, `.ogg`, `.m4a`, and `.flac` files from `music/`.
- Default look uses the HungerMonster design system. `COLORS` sits at the top
  of `playlist.js`. The colors and font sit at the top of `playlist.css`.
- `cover.png` is kept as the tool artwork/icon image. It is not shown in the
  simplified player.

## Change the font

The default font is Pixelify Sans. The font files are in `fonts/`. The page
loads them with the two `@font-face` blocks at the top of `playlist.css`.
The `--font` line in `:root` sets the font:

```css
--font: "Pixelify Sans", "Courier New", monospace;
```

To use a font that is already on the computer, change the `--font` line.

To use your own font file:

1. Copy the font file into `fonts/`. Use `.woff2` when you can.
2. In `playlist.css`, change `font-family` and `src` in the `@font-face`
   blocks to your font name and file name.
3. Change `--font` in `:root` to your font name.

The font is not part of the licence copyright. You can keep Pixelify Sans or
change it freely.

## How the track list works

The list loads by itself on page load. The page looks for files in three
places, in this order:

1. The `music/` folder itself, on a local server or a host that lists folders.
   The folder path is relative to the tool page and comes from
   `CONFIG.audioFolder` in `playlist.js`.
2. The GitHub API, on GitHub Pages. The page reads the same project folder
   through the repo that serves the page. It finds the repo and folder
   address from the page address. Leave `CONFIG.repo` and
   `CONFIG.repoFolder` empty for this.
3. `music/tracks.txt`, as a fallback for static hosts like itch.io.

Set `CONFIG.repo` (`"Owner/reponame"`) and `CONFIG.repoFolder` only when
you want a fixed repo or folder, for example on a custom domain. When they
are set, the page uses them instead of the current project folder.

In `music/tracks.txt`, one line is one audio file. Add a title with a pipe:

```
intro.wav
battle.mp3 | Battle Theme
```

On a static host that cannot list folders (for example itch.io), write the
file names in `music/tracks.txt`, one per line. itch.io uses this list to
find your tracks. Titles in `tracks.txt` are also used when the list is found
another way.

## License

Free to use under the /tools/ exception in the repository LICENSE.md.
Before you publish your copy, you must change the favicon, the artwork/icon
image, and the colors. You do not have to credit HungerMonster or link back,
but doing so is appreciated. Do not claim the original tool or code as your
own work.
