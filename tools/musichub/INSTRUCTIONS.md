# MusicHub — Instructions

This workflow matches an itch.io HTML5 music preview page. MusicHub is strictly
for itch.io projects. The player is a simple centered card with a big round
Play/Pause button, a pill progress bar, Prev / Next / Loop / Mute icon buttons,
and a track list with durations. It fits a 512 x 512 itch.io embed and scales
down cleanly on phone and mobile screens.
You make the music, copy it in, zip the folder, and upload it.

## 1. Add your music

1. Make or export your music as `.wav` or `.mp3`.
2. Copy the music files into `music/`.
3. Reload the page. New files show on a normal reload (the API list is cached
   for around 5 minutes on other page loads).
   - Local server or folder-listing host: the page reads `music/`.
   - GitHub Pages: the page reads the same project folder through the GitHub
     API. It finds the repo and folder from the page address. Leave `repo`
     and `repoFolder` empty in `CONFIG` (top of `playlist.js`).
   - Static host with no folder list (for example itch.io): write the file
     names in `music/tracks.txt`, one per line. itch.io uses this list to
     find your tracks. You can add a title after a pipe:
     `battle.mp3 | Battle Theme`.

   Set `repo` (`Owner/reponame`) and `repoFolder` in `CONFIG` only for a fixed
   repo or folder, for example on a custom domain.
4. Delete `music/sample.wav` and remove its line from `music/tracks.txt`
   when you publish your own music.

## 2. Replace the artwork

- `cover.png` is the tool artwork/icon image. It is not shown in the
  simplified player. Replace it with your own image before publishing.
- Size should be 2048 x 2048 pixels (square).
- Also replace `favicon.png` with your own page icon.

## 3. Change the look

Open `playlist.js` and edit the `COLOR SEGMENT` at the top.
`COLORS` changes the page colors. The defaults use the HungerMonster design
system colors: page `#14212e`, panel `#203a52`, panel hover `#2c4d69`,
text `#fdf0dc`, soft text `rgba(253, 240, 220, 0.68)`, accent `#e3c3a3`,
and accent text `#14212e`. Replace `favicon.png` with your own icon. The
default `favicon.png` is the HungerMonster Mascot favicon.
The `CONFIG` block right below `COLORS` changes folder names, labels, and the
GitHub Pages auto-list folder.

Before you publish your copy, you must change the favicon, the artwork/icon
image, and the colors. You do not have to credit HungerMonster or link back,
but doing so is appreciated. Do not claim the original tool or code as your own
work.

## 4. Name the playlist or album

The text above the track title shows the playlist or album name and the
track count. The default is `PLAYLIST - 1 TRACK`.

1. Open `playlist.js`.
2. Find `collection` in `CONFIG`.
3. Change `"Playlist"` to your playlist or album name, for example
   `"My Album"` or `"Winter Playlist"`.
4. Reload the page. The label above the track title shows your name and the
   track count, for example `MY ALBUM - 1 TRACK`.

## 5. Change the font

The default font is Pixelify Sans. The font files are in `fonts/`. The page
loads them with the two `@font-face` blocks at the top of `playlist.css`.
The `--font` line in `:root` sets the font:

```css
--font: "Pixelify Sans", "Courier New", monospace;
```

To use a font that is already on the computer, change the `--font` line.
For example: `--font: Georgia, "Times New Roman", serif;`

To use your own font file:

1. Copy the font file into `fonts/`. Use `.woff2` when you can.
2. In `playlist.css`, change `font-family` and `src` in the `@font-face`
   blocks to your font name and file name.
3. Change `--font` in `:root` to your font name.

The font is not part of the licence copyright. You can keep Pixelify Sans or
change it freely.

## 6. Test on your computer

Do not open `index.html` by double-clicking. Start a small local server in
the repository root:

```bash
python3 -m http.server 8000
```

Open `http://localhost:8000/tools/musichub/` in a browser.
Check that every track shows, plays, pauses, seeks, and moves to the next track.

## 7. Publish on itch.io

`musichub.zip` is ready to upload. It has `index.html` at the top.

1. Make your edits first: `playlist.js`, `playlist.css`, `cover.png`,
   `favicon.png`, and the files in `music/`. Write each audio file name in
   `music/tracks.txt`.
2. If you edit the files, zip them with `index.html` at the top of the zip.
   Do not put them inside an extra folder.
3. On itch.io, make a new project for your soundtrack.
4. Upload `musichub.zip` as an HTML5 file. Mark it "This file will be played in the browser".
5. Under downloads, upload each music file from `music/` as its own downloadable file.
6. Set the page size to 512 x 512. The simple centered player fits that embed
   and scales down on phone and mobile.
7. Save and test the page on itch.io, including on a phone if you can.

## 8. What is inside the download zip

`musichub.zip` has the tool files at the top level, including `index.html`:
`playlist.css`, `playlist.js`, `cover.png`, `favicon.png`, `fonts/`,
`music/`, `README.md`, and `INSTRUCTIONS.md`. There is no extra wrapper
folder. You can upload it directly to itch.io as a playable HTML5 file, or
unzip it to edit the files and zip them again.

## 9. Remove the tool

Delete the `tools/musichub/` folder, then remove its card from `TOOLS` in
`script.js` at the site root.
