# Devlog — Instructions

## 1. Write a post

1. Make a new file inside `post/`.
2. Name it with the date: `yyyy-mm-dd.md`, for example `2026-12-20.md`.
   One file per day.
3. Start with a `# Title` line, then write your text.
4. To add a photo, copy the image into `post/img/`.
5. In the text, write the photo reference and the image link together,
   inside the sentence where you talk about the photo:

   ```md
   I fixed the wall tiles today. See ![log 1.1](img/screenshot.png) for the new set.
   ```

   - `log 1.1` is the reference name. The page shows it as a label at that
     spot in the sentence.
   - The photo shows below the whole post, not inside the paragraph.
   - Give each photo its own number: `log 1.1`, `log 1.2`, `log 2.1`.

6. To add a video, copy the video into `post/img/` and use the same syntax.
   The file extension picks the video player: `.mp4`, `.webm`, `.ogv`,
   `.ogg`, `.mov`, and `.m4v` are videos.

   ```md
   Here is the same wall in motion: ![log 1.2](img/wall-clip.mp4).
   ```

   - Use `.mp4` or `.webm` for the best browser support.
   - The video shows below the post with its caption. It does not autoplay.
   - The reader can play, pause, and open it in full screen.

## 2. The post list updates by itself

Reload the page. The list updates on around 5 minutes.
- Local server or folder-listing host: the page reads `post/`.
- GitHub Pages: the page reads the same project folder through the GitHub
  API. It finds the repo and folder from the page address. Leave `repo` and
  `repoFolder` empty in `CONFIG` (top of `devlog.js`).
- Static host with no folder list (for example itch.io): write the file
  names in `post/posts.txt`, one per line.

Set `repo` (`Owner/reponame`) and `repoFolder` in `CONFIG` only for a fixed
repo or folder, for example on a custom domain.

## 3. Change the look

Open `devlog.js` and edit the `COLOR SEGMENT` at the top.
`COLORS` changes the page colors. The defaults use the HungerMonster design
system colors: page `#14212e`, panel `#203a52`, panel hover `#2c4d69`,
text `#fdf0dc`, soft text `rgba(253, 240, 220, 0.68)`, accent `#e3c3a3`,
accent text `#14212e`, and quote `#b4929c`. Replace `favicon.png` with your own icon. The
default `favicon.png` is the HungerMonster Mascot favicon.
The `CONFIG` block right below `COLORS` changes folder names, the title, and
the GitHub Pages auto-list folder.

Before you publish your copy, you must change the favicon, the icon, and the
colors. You do not have to credit HungerMonster or link back, but doing so
is appreciated. Do not claim the original tool or code as your own work.

## 4. Change the font

The default font is Pixelify Sans. The font files are in `fonts/`. The page
loads them with the two `@font-face` blocks at the top of `devlog.css`.
The `--font` line in `:root` sets the font:

```css
--font: "Pixelify Sans", "Courier New", monospace;
```

To use a font that is already on the computer, change the `--font` line.
For example: `--font: Georgia, "Times New Roman", serif;`

To use your own font file:

1. Copy the font file into `fonts/`. Use `.woff2` when you can.
2. In `devlog.css`, change `font-family` and `src` in the `@font-face`
   blocks to your font name and file name.
3. Change `--font` in `:root` to your font name.

The font is not part of the licence copyright. You can keep Pixelify Sans or
change it freely.

## 5. Test on your computer

Start a small local server in the repository root:

```bash
python3 -m http.server 8000
```

Open `http://localhost:8000/tools/devlog/` in a browser.
Check that posts show, the list opens each post, and photos and videos show
below the text. On a phone screen, check that the `Posts` button slides the
post list in from the right side. Check that it closes after you pick a post,
tap outside the list, press Escape, or press `×`.

## 6. Share or publish

Select every file and folder in this tool folder
(`index.html`, `devlog.css`, `devlog.js`, `favicon.png`, `fonts/`, `post/`).
Do not select the `.zip` file itself. Zip them together with
`index.html` at the top. Upload the zip to any static host, or use it as
an itch.io HTML5 page.

## 7. What is inside the download zip

`devlog.zip` has the tool files at the top level, including `index.html`:
the same files in this folder, ready to edit or re-zip.

## 8. Remove the tool

Delete the `tools/devlog/` folder, then remove its card from `TOOLS` in
`script.js` at the site root.
