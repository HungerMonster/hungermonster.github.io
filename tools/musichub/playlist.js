(function () {
  "use strict";

  // COLOR SEGMENT — change these before you publish your own copy.
  // The defaults use the HungerMonster design system colors in style.css.
  var COLORS = {
    page: "#14212e",
    panel: "#203a52",
    panelHover: "#2c4d69",
    line: "rgba(253, 240, 220, 0.18)",
    lineStrong: "rgba(253, 240, 220, 0.3)",
    text: "#fdf0dc",
    soft: "rgba(253, 240, 220, 0.68)",
    accent: "#e3c3a3",
    accentText: "#14212e"
  };

  // CONFIG — folder names and labels.
  // collection is the playlist or album name. Set it to "My Album" or any
  // name you want. It shows as "NAME - 1 TRACK" above the player.
  // audioFolder is relative to this tool page, for example "music/" or "../songs/".
  // On GitHub Pages a static page cannot read the folder, so the page asks the
  // GitHub API for the file list in the same project folder. Leave repo and
  // repoFolder empty to find the current GitHub Pages repo and folder
  // automatically. Set both only to use a fixed repo and folder, for example
  // on a custom domain.
  var CONFIG = {
    tracksFile: "music/tracks.txt",
    audioFolder: "music/",
    repo: "",
    repoFolder: "",
    collection: "Playlist"
  };

  var AUDIO_EXT = /\.(wav|mp3|ogg|m4a|flac)$/i;
  var CACHE_MS = 300000;
  var ICON_PLAY =
    '<svg class="icon icon-play" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M8 5v14l11-7z"/></svg>';
  var ICON_PAUSE =
    '<svg class="icon icon-pause" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 5h4v14H6zm8 0h4v14h-4z"/></svg>';

  // A normal reload should show files added since the last visit. The API
  // response is cached for other page loads to stay under GitHub's rate limit.
  function pageWasReloaded() {
    try {
      if (window.performance && typeof window.performance.getEntriesByType === "function") {
        var entries = window.performance.getEntriesByType("navigation");
        if (entries && entries[0] && entries[0].type) {
          return entries[0].type === "reload";
        }
      }
      if (window.performance && window.performance.navigation) {
        return window.performance.navigation.type === 1;
      }
    } catch (error) {
      // Performance API is optional.
    }
    return false;
  }

  // Apply the color segment to the CSS variables.
  var rootStyle = document.documentElement.style;
  rootStyle.setProperty("--page-bg", COLORS.page);
  rootStyle.setProperty("--panel-bg", COLORS.panel);
  rootStyle.setProperty("--panel-hover", COLORS.panelHover);
  rootStyle.setProperty("--line", COLORS.line);
  rootStyle.setProperty("--line-strong", COLORS.lineStrong);
  rootStyle.setProperty("--text", COLORS.text);
  rootStyle.setProperty("--soft", COLORS.soft);
  rootStyle.setProperty("--accent", COLORS.accent);
  rootStyle.setProperty("--accent-text", COLORS.accentText);

  var player = document.getElementById("player");
  var audio = document.getElementById("audio");
  var list = document.getElementById("tracks");
  var titleEl = document.getElementById("now-title");
  var countEl = document.getElementById("track-count");
  var statusEl = document.getElementById("status");
  var playBtn = document.getElementById("play");
  var prevBtn = document.getElementById("prev");
  var nextBtn = document.getElementById("next");
  var loopBtn = document.getElementById("loop");
  var muteBtn = document.getElementById("mute");
  var seek = document.getElementById("seek");
  var curTime = document.getElementById("cur-time");
  var durTime = document.getElementById("dur-time");

  if (!player || !audio || !list || !titleEl || !playBtn) {
    return;
  }

  var tracks = [];
  var current = -1;
  var itemButtons = [];
  var loopOn = false;

  function showStatus(text) {
    statusEl.textContent = text;
    statusEl.hidden = false;
  }

  function clearStatus() {
    statusEl.hidden = true;
    statusEl.textContent = "";
  }

  function formatTime(seconds) {
    if (!isFinite(seconds) || seconds < 0) {
      return "00:00";
    }
    var total = Math.floor(seconds);
    var m = Math.floor(total / 60);
    var s = total % 60;
    return (m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s;
  }

  function titleFromFile(file) {
    return String(file)
      .replace(/^.*\//, "")
      .replace(/\.[^.]+$/, "")
      .replace(/[-_]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function encodePath(path) {
    return String(path)
      .split("/")
      .map(function (part) {
        return encodeURIComponent(part);
      })
      .join("/");
  }

  function uniqueFiles(input) {
    var seen = Object.create(null);
    var out = [];
    (input || []).forEach(function (name) {
      var key = String(name).toLowerCase();
      if (key && !seen[key]) {
        seen[key] = true;
        out.push(String(name));
      }
    });
    return out;
  }

  // Read file names from a server folder listing (local server, autoindex host).
  function parseFolderLinks(html) {
    var files = [];
    var re = /href\s*=\s*["']([^"']+)["']/gi;
    var match;
    while ((match = re.exec(String(html || "")))) {
      var href = match[1].split("#")[0].split("?")[0].trim();
      if (!href || /^[a-z][a-z0-9+.-]*:/i.test(href) || href.charAt(0) === "/") {
        continue;
      }
      if (href.indexOf("/") !== -1) {
        continue;
      }
      try {
        href = decodeURIComponent(href);
      } catch (error) {
        // Keep the raw name.
      }
      if (/[\\/]/.test(href)) {
        continue;
      }
      if (AUDIO_EXT.test(href)) {
        files.push(href);
      }
    }
    return uniqueFiles(files);
  }

  function listFromDirectory() {
    return fetch(CONFIG.audioFolder, { cache: "no-store" })
      .then(function (response) {
        if (!response.ok) {
          return "";
        }
        return response.text();
      })
      .then(parseFolderLinks)
      .catch(function () {
        return [];
      });
  }

  // Clean folder parts and resolve relative steps such as "..".
  function pathParts(value) {
    var out = [];
    String(value || "")
      .split("/")
      .forEach(function (part) {
        if (!part || part === ".") {
          return;
        }
        if (part === "..") {
          out.pop();
          return;
        }
        out.push(part);
      });
    return out;
  }

  // Folder of the current page, relative to the site root.
  function pagePathParts() {
    var path = String(window.location.pathname || "/");
    var parts = [];
    path.split("/").forEach(function (part) {
      if (!part) {
        return;
      }
      try {
        parts.push(decodeURIComponent(part));
      } catch (error) {
        parts.push(part);
      }
    });
    if (path.charAt(path.length - 1) !== "/" && parts.length > 0) {
      parts.pop();
    }
    return parts;
  }

  // GitHub API targets. With repo and repoFolder empty, use the current
  // GitHub Pages project and the folder relative to this page.
  function apiTargets() {
    var repo = String(CONFIG.repo || "").trim();
    var folder = String(CONFIG.repoFolder || "").trim();
    if (repo && folder) {
      return [{ repo: repo, folder: pathParts(folder).join("/") }];
    }
    var host = String(window.location.hostname || "").toLowerCase();
    var match = /^([a-z0-9-]+)\.github\.io$/.exec(host);
    if (!match) {
      return [];
    }
    var owner = match[1];
    var pageParts = pagePathParts();
    var pageFolder = pageParts.join("/") + "/" + CONFIG.audioFolder;
    var folderParts = pathParts(pageFolder);
    if (!folderParts.length) {
      return [];
    }
    var targets = [
      { repo: owner + "/" + owner + ".github.io", folder: folderParts.join("/") }
    ];
    // A project site at its root (/project/) has only one path part. It still
    // lives in the project repo, so add that target too.
    if (pageParts.length > 0) {
      var projectFolder = pageParts.slice(1).join("/") + "/" + CONFIG.audioFolder;
      var projectParts = pathParts(projectFolder);
      if (projectParts.length) {
        targets.push({ repo: owner + "/" + pageParts[0], folder: projectParts.join("/") });
      }
    }
    return targets;
  }

  function apiUrl(target) {
    return (
      "https://api.github.com/repos/" +
      target.repo +
      "/contents/" +
      target.folder
        .split("/")
        .filter(Boolean)
        .map(encodeURIComponent)
        .join("/")
    );
  }

  function readCache(key) {
    try {
      var raw = window.sessionStorage.getItem(key);
      var data = raw ? JSON.parse(raw) : null;
      if (data && data.files && Date.now() - data.time < CACHE_MS) {
        return data.files;
      }
    } catch (error) {
      // Storage is off. Skip the cache.
    }
    return null;
  }

  function writeCache(key, files) {
    try {
      window.sessionStorage.setItem(key, JSON.stringify({ time: Date.now(), files: files }));
    } catch (error) {
      // Storage is off. Skip the cache.
    }
  }

  function listFromApi() {
    var urls = apiTargets().map(apiUrl);
    if (!urls.length) {
      return Promise.resolve([]);
    }
    var cached = null;
    if (!pageWasReloaded()) {
      urls.forEach(function (url) {
        if (!cached) {
          cached = readCache("musichub:" + url);
        }
      });
    }
    if (cached) {
      return Promise.resolve(cached);
    }
    function tryUrl(index) {
      if (index >= urls.length) {
        return Promise.resolve([]);
      }
      var url = urls[index];
      return fetch(url, { cache: "no-store" })
        .then(function (response) {
          if (!response.ok) {
            throw new Error("List request failed");
          }
          return response.json();
        })
        .then(function (data) {
          if (!Array.isArray(data)) {
            return [];
          }
          var files = uniqueFiles(
            data
              .filter(function (item) {
                return item && item.type === "file" && AUDIO_EXT.test(item.name || "");
              })
              .map(function (item) {
                return item.name;
              })
          );
          if (files.length > 0) {
            writeCache("musichub:" + url, files);
            return files;
          }
          return tryUrl(index + 1);
        })
        .catch(function () {
          return tryUrl(index + 1);
        });
    }
    return tryUrl(0);
  }

  // Optional list. Titles and fallback files come from music/tracks.txt.
  // One line = one audio file inside music/.
  // Add a title after | if you want:  battle.mp3 | Battle Theme
  function parseTracks(text) {
    var result = [];
    var seen = Object.create(null);

    String(text || "")
      .split(/\r?\n/)
      .forEach(function (line) {
        line = line.trim();
        if (!line || line.charAt(0) === "#") {
          return;
        }
        var parts = line.split("|");
        var file = parts[0].trim().replace(/^\.?\//, "").replace(/^(?:music|musichub)\//i, "");
        if (!file || /[\\/]/.test(file) || file === "." || file === "..") {
          return;
        }
        if (!AUDIO_EXT.test(file)) {
          return;
        }
        var key = file.toLowerCase();
        if (seen[key]) {
          return;
        }
        seen[key] = true;
        result.push({
          file: file,
          title: parts.slice(1).join("|").trim()
        });
      });

    return result;
  }

  function listFromManifest() {
    return fetch(CONFIG.tracksFile, { cache: "no-store" })
      .then(function (response) {
        return response.ok ? response.text() : "";
      })
      .then(parseTracks)
      .catch(function () {
        return [];
      });
  }

  function makeTrack(file, customTitle) {
    return {
      file: file,
      src: CONFIG.audioFolder + encodePath(file),
      title: customTitle || titleFromFile(file) || file,
      duration: null
    };
  }

  function buildTracks(files, entries) {
    var titles = Object.create(null);
    entries.forEach(function (entry) {
      if (entry.title) {
        titles[entry.file.toLowerCase()] = entry.title;
      }
    });
    return files
      .slice()
      .sort(function (a, b) {
        return a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" });
      })
      .map(function (file) {
        return makeTrack(file, titles[String(file).toLowerCase()] || "");
      });
  }

  // Find music without running a script:
  // 1. folder listing (local server or autoindex host),
  // 2. GitHub API (GitHub Pages),
  // 3. music/tracks.txt (fallback for other static hosts).
  function discoverTracks() {
    var host = String(window.location.hostname || "").toLowerCase();
    var githubPages = /\.github\.io$/.test(host) && apiTargets().length > 0;
    var first = githubPages ? Promise.resolve([]) : listFromDirectory();
    return first
      .then(function (files) {
        if (files.length > 0) {
          return files;
        }
        return listFromApi();
      })
      .then(function (files) {
        return listFromManifest().then(function (entries) {
          if (files.length > 0) {
            return buildTracks(files, entries);
          }
          return entries.map(function (entry) {
            return makeTrack(entry.file, entry.title);
          });
        });
      });
  }

  function setSeekProgress(ratio) {
    if (!seek) {
      return;
    }
    ratio = Math.max(0, Math.min(1, ratio || 0));
    var pct = (ratio * 100).toFixed(2) + "%";
    seek.style.setProperty("--progress", pct);
    if (isFinite(audio.duration) && audio.duration > 0) {
      seek.value = String(Math.round(ratio * 1000));
    }
  }

  function updatePlayButton() {
    var playing = !audio.paused && current >= 0;
    player.classList.toggle("is-playing", playing);
    playBtn.setAttribute("aria-label", playing ? "Pause" : "Play");
  }

  function updateActiveItem() {
    itemButtons.forEach(function (button, index) {
      var active = index === current;
      button.classList.toggle("is-active", active);
      button.classList.toggle("is-playing", active && !audio.paused);
    });
  }

  function updateLoopButton() {
    if (!loopBtn) {
      return;
    }
    loopBtn.classList.toggle("is-active", loopOn);
    loopBtn.setAttribute("aria-pressed", loopOn ? "true" : "false");
    loopBtn.setAttribute("aria-label", loopOn ? "Loop on" : "Loop off");
    audio.loop = loopOn || tracks.length === 1;
  }

  function updateMuteButton() {
    if (!muteBtn) {
      return;
    }
    muteBtn.classList.toggle("is-muted", audio.muted);
    muteBtn.setAttribute("aria-pressed", audio.muted ? "true" : "false");
    muteBtn.setAttribute("aria-label", audio.muted ? "Unmute" : "Mute");
  }

  // Read each track's duration for the track list without changing the
  // current audio source.
  function probeDuration(track, index) {
    if (track.duration != null) {
      return;
    }
    try {
      var probe = new Audio();
      probe.preload = "metadata";
      probe.src = track.src;
      probe.addEventListener("loadedmetadata", function () {
        if (isFinite(probe.duration) && probe.duration > 0) {
          track.duration = probe.duration;
          var durEl = itemButtons[index] && itemButtons[index].querySelector(".track-dur");
          if (durEl) {
            durEl.textContent = formatTime(track.duration);
          }
          if (index === current && durTime) {
            durTime.textContent = formatTime(track.duration);
          }
        }
        probe.removeAttribute("src");
        try {
          probe.load();
        } catch (error) {
          // Ignore cleanup errors.
        }
      });
      probe.addEventListener("error", function () {
        var durEl = itemButtons[index] && itemButtons[index].querySelector(".track-dur");
        if (durEl && track.duration == null) {
          durEl.textContent = "--:--";
        }
      });
    } catch (error) {
      // Metadata probe is optional.
    }
  }

  function renderTracks() {
    list.innerHTML = "";
    itemButtons = [];

    tracks.forEach(function (track, index) {
      var item = document.createElement("li");
      var button = document.createElement("button");
      button.type = "button";
      button.className = "track";
      button.setAttribute("aria-label", "Play " + track.title);

      var playIcon = document.createElement("span");
      playIcon.className = "track-play";
      playIcon.setAttribute("aria-hidden", "true");
      playIcon.innerHTML = ICON_PLAY + ICON_PAUSE;

      var num = document.createElement("span");
      num.className = "track-num";
      num.textContent = (index + 1) + ".";

      var name = document.createElement("span");
      name.className = "track-name";
      name.textContent = track.title;

      var dur = document.createElement("span");
      dur.className = "track-dur";
      dur.textContent = track.duration != null ? formatTime(track.duration) : "--:--";

      button.appendChild(playIcon);
      button.appendChild(num);
      button.appendChild(name);
      button.appendChild(dur);

      button.addEventListener("click", function () {
        if (index === current) {
          togglePlay();
        } else {
          loadTrack(index, true);
        }
      });

      item.appendChild(button);
      list.appendChild(item);
      itemButtons.push(button);
      probeDuration(track, index);
    });
  }

  function playAudio() {
    if (current < 0) {
      return;
    }
    var started = audio.play();
    if (started && typeof started.catch === "function") {
      started.catch(function () {
        if (audio.error) {
          updatePlayButton();
          updateActiveItem();
          return;
        }
        showStatus("The browser blocked playback. Press Play again.");
        updatePlayButton();
        updateActiveItem();
      });
    }
  }

  function loadTrack(index, autoplay) {
    if (index < 0 || index >= tracks.length) {
      return;
    }
    current = index;
    var track = tracks[index];

    clearStatus();
    titleEl.textContent = track.title;
    audio.loop = loopOn || tracks.length === 1;
    audio.src = track.src;
    audio.load();

    if (seek) {
      seek.value = "0";
      seek.style.setProperty("--progress", "0%");
    }
    if (curTime) {
      curTime.textContent = "00:00";
    }
    if (durTime) {
      durTime.textContent = track.duration != null ? formatTime(track.duration) : "00:00";
    }

    if (itemButtons[index]) {
      itemButtons[index].classList.remove("is-error");
    }

    updateActiveItem();

    if (autoplay) {
      playAudio();
    }
  }

  function step(direction) {
    if (tracks.length < 2) {
      return;
    }
    var next = (current + direction + tracks.length) % tracks.length;
    loadTrack(next, true);
  }

  function togglePlay() {
    if (current < 0) {
      if (tracks.length > 0) {
        loadTrack(0, true);
      }
      return;
    }
    if (audio.paused) {
      playAudio();
    } else {
      audio.pause();
    }
  }

  function setControlsEnabled(enabled) {
    playBtn.disabled = !enabled;
    if (seek) {
      seek.disabled = !enabled;
    }
    if (loopBtn) {
      loopBtn.disabled = !enabled;
    }
    if (muteBtn) {
      muteBtn.disabled = !enabled;
    }
  }

  function collectionName() {
    var name = String(CONFIG.collection || "").trim();
    return name || "Playlist";
  }

  function setup(trackList) {
    tracks = trackList;
    list.innerHTML = "";

    if (tracks.length === 0) {
      titleEl.textContent = "No tracks yet";
      countEl.textContent = collectionName();
      setControlsEnabled(false);
      if (prevBtn) {
        prevBtn.hidden = true;
      }
      if (nextBtn) {
        nextBtn.hidden = true;
      }
      showStatus(
        "No tracks found. Put .wav, .mp3, .ogg, .m4a, or .flac files in the music/ folder. On a static host that cannot list folders, also write the file names in music/tracks.txt."
      );
      return;
    }

    var single = tracks.length === 1;
    if (prevBtn) {
      prevBtn.hidden = single;
    }
    if (nextBtn) {
      nextBtn.hidden = single;
    }
    countEl.textContent = collectionName() + " - " + tracks.length + (single ? " track" : " tracks");
    titleEl.textContent = tracks[0].title;
    setControlsEnabled(true);
    updateLoopButton();
    updateMuteButton();
    renderTracks();
    loadTrack(0, false);
    updateActiveItem();
  }

  // Controls
  playBtn.addEventListener("click", togglePlay);

  if (prevBtn) {
    prevBtn.addEventListener("click", function () {
      step(-1);
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener("click", function () {
      step(1);
    });
  }

  if (loopBtn) {
    loopBtn.addEventListener("click", function () {
      loopOn = !loopOn;
      updateLoopButton();
    });
  }

  if (muteBtn) {
    muteBtn.addEventListener("click", function () {
      audio.muted = !audio.muted;
      updateMuteButton();
    });
  }

  if (seek) {
    seek.addEventListener("input", function () {
      if (!isFinite(audio.duration) || audio.duration <= 0) {
        return;
      }
      var ratio = Number(seek.value) / 1000;
      audio.currentTime = ratio * audio.duration;
      setSeekProgress(ratio);
    });
  }

  // Audio events
  audio.addEventListener("play", function () {
    clearStatus();
    updatePlayButton();
    updateActiveItem();
  });

  audio.addEventListener("pause", function () {
    updatePlayButton();
    updateActiveItem();
  });

  audio.addEventListener("ended", function () {
    if (tracks.length > 1) {
      step(1);
    } else {
      updatePlayButton();
      updateActiveItem();
    }
  });

  audio.addEventListener("loadedmetadata", function () {
    if (current >= 0 && tracks[current] && isFinite(audio.duration) && audio.duration > 0) {
      tracks[current].duration = audio.duration;
      if (durTime) {
        durTime.textContent = formatTime(audio.duration);
      }
      var durEl = itemButtons[current] && itemButtons[current].querySelector(".track-dur");
      if (durEl) {
        durEl.textContent = formatTime(audio.duration);
      }
    }
    if (isFinite(audio.duration) && audio.duration > 0) {
      setSeekProgress(audio.currentTime / audio.duration);
    }
  });

  audio.addEventListener("timeupdate", function () {
    if (curTime) {
      curTime.textContent = formatTime(audio.currentTime);
    }
    if (isFinite(audio.duration) && audio.duration > 0) {
      setSeekProgress(audio.currentTime / audio.duration);
    }
  });

  audio.addEventListener("volumechange", updateMuteButton);

  audio.addEventListener("error", function () {
    if (current < 0 || !tracks[current]) {
      return;
    }
    showStatus("Could not load " + tracks[current].file + ". Check the file name and path.");
    if (itemButtons[current]) {
      itemButtons[current].classList.add("is-error");
    }
    updatePlayButton();
    updateActiveItem();
  });

  // Load the track list on page load.
  discoverTracks()
    .then(function (found) {
      setup(found);
    })
    .catch(function () {
      setup([]);
    });
})();
