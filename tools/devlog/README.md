# Devlog

A small daily devlog reader. Each day is one markdown file in `post/`.
The file name rule is `yyyy-mm-dd.md`, so there is one post per day.

The page finds the post files by itself on page load. You do not need to run
a script to see new posts.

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
| Quote | `#b4929c` | `--quote` | `COLORS.quote` |

Before you publish your own copy, you must change the favicon (`favicon.png`),
the icon, and the colors. You do not have to credit HungerMonster or link
back, but doing so is appreciated. Do not claim the original tool or code as
your own work. See LICENSE.md section 4 in the repository.

## Files

```
tools/devlog/
├── index.html         Page layout
├── devlog.css         Styles + @font-face + --font (default look)
├── devlog.js          Post reader, markdown parser + COLOR SEGMENT + CONFIG
├── favicon.png        Page icon (default: HungerMonster Mascot). Replace it for your copy.
├── fonts/
│   ├── pixelify-sans-latin.woff2
│   └── pixelify-sans-latin-ext.woff2
├── post/
│   ├── posts.txt      Optional fallback list of post files
│   ├── 2026-12-15.md  Markdown syntax guide (placeholder)
│   ├── 2026-12-16.md  Why use Devlog (placeholder)
│   └── img/           Photos and videos used by posts
├── README.md          This file
├── INSTRUCTIONS.md    Step-by-step workflow
└── devlog.zip         Upload package (index.html at the top)
```

## How a post works

Write text first. Photos and videos never sit inside the text. They go in a
gallery below the post, like pictures in a textbook.

In the markdown text, write the photo or video with its reference name inside
the sentence where you talk about it:

```md
# The cave tiles

I fixed the wall tiles today. See ![log 1.1](img/log-1.1.png) for the new set.
Here is the same wall in motion: ![log 1.2](img/wall-clip.mp4).
```

- The paragraph shows `log 1.1` as a small label in the text.
- The photo or video shows at the bottom of the post with the caption
  `log 1.1`.
- Media files live in `post/img/`.
- Use one post per day: `post/2026-12-16.md`.

### Video

Write a video link the same way as a photo. The page checks the file
extension: `.mp4`, `.webm`, `.ogv`, `.ogg`, `.mov`, and `.m4v` open in a
video player with play, pause, and full-screen controls. All other files
open as images.

- Use `.mp4` or `.webm` for the best browser support.
- Videos play only when the reader presses play. They do not autoplay.
- A video file can be large. Keep clips short to keep the page fast.

Markdown support: `#` headings, paragraphs, `-` and `1.` lists,
`**bold**`, `*italic*`, `` `code` ``, `> quotes`, links,
`---` lines, fenced code blocks, and `![label](path)` photos and videos.

## Change the font

The default font is Pixelify Sans. The font files are in `fonts/`. The page
loads them with the two `@font-face` blocks at the top of `devlog.css`.
The `--font` line in `:root` sets the font:

```css
--font: "Pixelify Sans", "Courier New", monospace;
```

To use a font that is already on the computer, change the `--font` line.

To use your own font file:

1. Copy the font file into `fonts/`. Use `.woff2` when you can.
2. In `devlog.css`, change `font-family` and `src` in the `@font-face`
   blocks to your font name and file name.
3. Change `--font` in `:root` to your font name.

The font is not part of the licence copyright. You can keep Pixelify Sans or
change it freely.

## How the post list works

The list loads by itself on page load. The page looks for posts in three
places, in this order:

1. The `post/` folder itself, on a local server or a host that lists folders.
   The folder path is relative to the tool page and comes from
   `CONFIG.postFolder` in `devlog.js`.
2. The GitHub API, on GitHub Pages. The page reads the same project folder
   through the repo that serves the page. It finds the repo and folder
   address from the page address. Leave `CONFIG.repo` and
   `CONFIG.repoFolder` empty for this.
3. `post/posts.txt`, as a fallback for static hosts like itch.io.

On a static host that cannot list folders, write the post file names in
`post/posts.txt`, one per line.

On phone screens, the post list is a side drawer. Press the hamburger
`Posts` button in the header and the list slides in from the right side.
Tap a post, tap outside the list, press Escape, or press the `×` button to
close it. On wider screens, the post list is a sidebar on the left.

Set `CONFIG.repo` (`"Owner/reponame"`) and `CONFIG.repoFolder` only when
you want a fixed repo or folder, for example on a custom domain. When they
are set, the page uses them instead of the current project folder.

## License

Free to use under the /tools/ exception in the repository LICENSE.md.
Before you publish your copy, you must change the favicon, the icon, and the
colors. You do not have to credit HungerMonster or link back, but doing so
is appreciated. Do not claim the original tool or code as your own work.
