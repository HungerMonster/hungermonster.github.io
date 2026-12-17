(function () {
  "use strict";

  // The showcase opens in an iframe inside the home page.
  // The home page keeps the one player, so the iframe must not make a second one.
  var embedded = false;
  try {
    embedded = window.self !== window.top;
  } catch (error) {
    embedded = true;
  }
  if (embedded) {
    return;
  }

  var script = document.currentScript;
  var audioSrc = (script && script.dataset.audio) || "assets/audio/music.wav";
  var STORAGE_KEY = "hm-music-state";

  var player = document.createElement("div");
  player.className = "music-player";
  player.id = "music-player";
  player.setAttribute("popover", "manual");
  player.innerHTML =
    '<audio id="music-audio" preload="metadata" loop></audio>' +
    '<button type="button" class="music-pill" id="music-toggle" aria-label="Play music" aria-pressed="false">' +
      '<span class="music-disc" aria-hidden="true">♪</span>' +
      '<span class="music-bars" aria-hidden="true"><i></i><i></i><i></i><i></i></span>' +
      '<span class="music-icon music-icon--play" aria-hidden="true">▶</span>' +
      '<span class="music-icon music-icon--pause" aria-hidden="true">❚❚</span>' +
      '<span class="music-label" id="music-label">Music</span>' +
    "</button>";

  document.body.appendChild(player);

  var audio = player.querySelector("#music-audio");
  var toggle = player.querySelector("#music-toggle");
  var label = player.querySelector("#music-label");
  var unavailable = false;

  audio.src = audioSrc;

  function supportsPopover() {
    return typeof player.showPopover === "function";
  }

  function raisePlayer() {
    if (!supportsPopover()) {
      return;
    }
    try {
      if (player.matches(":popover-open")) {
        player.hidePopover();
      }
      player.showPopover();
    } catch (error) {
      // Older browsers can reject the call. The CSS position still works.
    }
  }

  raisePlayer();

  // A modal <dialog> goes to the top layer and can cover the pill.
  // Move the button into the open dialog, then move it back when the dialog closes.
  // The audio element stays in the player, so the music keeps playing.
  function dockToggle() {
    var openDialog = document.querySelector("dialog[open]");
    if (openDialog) {
      if (toggle.parentNode !== openDialog) {
        openDialog.appendChild(toggle);
      }
    } else if (toggle.parentNode !== player) {
      player.appendChild(toggle);
    }
    raisePlayer();
  }

  document.addEventListener(
    "toggle",
    function (event) {
      var target = event.target;
      if (target && target.tagName === "DIALOG") {
        window.setTimeout(dockToggle, 0);
      }
    },
    true
  );

  function setPlaying(playing) {
    player.classList.toggle("is-playing", playing);
    toggle.classList.toggle("is-playing", playing);
    toggle.setAttribute("aria-pressed", playing ? "true" : "false");
    if (!unavailable) {
      toggle.setAttribute("aria-label", playing ? "Pause music" : "Play music");
    }
  }

  function setUnavailable() {
    unavailable = true;
    player.classList.remove("is-playing");
    player.classList.add("is-unavailable");
    toggle.classList.remove("is-playing");
    toggle.classList.add("is-unavailable");
    label.textContent = "No music";
    toggle.setAttribute("aria-pressed", "false");
    toggle.setAttribute("aria-label", "Music file not available");
    toggle.title = "Add your song at " + audioSrc;
  }

  function clearUnavailable() {
    unavailable = false;
    player.classList.remove("is-unavailable");
    toggle.classList.remove("is-unavailable");
    label.textContent = "Music";
    toggle.removeAttribute("title");
    toggle.setAttribute("aria-label", audio.paused ? "Play music" : "Pause music");
  }

  function loadSaved() {
    try {
      var raw = window.sessionStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (error) {
      return null;
    }
  }

  function saveState() {
    try {
      window.sessionStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          time: audio.currentTime || 0,
          playing: userWanted
        })
      );
    } catch (error) {
      // Storage can be blocked. Music still works without it.
    }
  }

  var saved = loadSaved();
  var savedTime =
    saved && typeof saved.time === "number" && isFinite(saved.time) && saved.time > 0
      ? saved.time
      : 0;
  // Music plays by default. It only stays off after the user clicks stop.
  var userWanted = saved && typeof saved.playing === "boolean" ? saved.playing : true;

  function tryPlay() {
    if (audio.muted) {
      startMuted();
      return;
    }
    var started = audio.play();
    if (started && typeof started.catch === "function") {
      started.catch(function () {
        // The browser blocked sound before the first click. Start silent now,
        // then turn the sound on at the first click or key press.
        startMuted();
      });
    }
  }

  function startMuted() {
    if (!userWanted) {
      return;
    }
    audio.muted = true;
    var started = audio.play();
    if (started && typeof started.catch === "function") {
      started.catch(function () {
        setPlaying(false);
        listenForGesture();
      });
    }
    listenForGesture();
  }

  function listenForGesture() {
    if (!userWanted) {
      return;
    }
    function onGesture(event) {
      // A click on the player button is handled by the button itself.
      if (event && event.target && toggle.contains(event.target)) {
        return;
      }
      removeGesture();
      audio.muted = false;
      if (userWanted && audio.paused) {
        tryPlay();
      }
    }
    function removeGesture() {
      window.removeEventListener("pointerdown", onGesture, true);
      window.removeEventListener("keydown", onGesture, true);
      window.removeEventListener("touchstart", onGesture, true);
    }
    window.addEventListener("pointerdown", onGesture, true);
    window.addEventListener("keydown", onGesture, true);
    window.addEventListener("touchstart", onGesture, true);
  }

  function applySavedTime() {
    if (!savedTime) {
      return;
    }
    try {
      if (isFinite(audio.duration) && savedTime >= audio.duration) {
        savedTime = 0;
        return;
      }
      audio.currentTime = savedTime;
    } catch (error) {
      // The browser may not allow seeking before the file is ready.
    }
  }

  if (audio.readyState >= 1) {
    applySavedTime();
  } else {
    audio.addEventListener("loadedmetadata", applySavedTime);
  }

  if (userWanted) {
    tryPlay();
  }

  audio.addEventListener("play", function () {
    clearUnavailable();
    setPlaying(true);
    saveState();
  });

  audio.addEventListener("pause", function () {
    setPlaying(false);
    saveState();
  });

  audio.addEventListener("error", setUnavailable);

  toggle.addEventListener("click", function () {
    if (toggle.classList.contains("is-unavailable")) {
      // Show that the click did something while the browser retries the file.
      label.textContent = "Retrying...";
      toggle.setAttribute("aria-label", "Retrying music");
      audio.load();
    }

    // The song may already run silent because the browser blocked sound.
    // In that case the first click turns the sound on, it does not stop the song.
    if (audio.muted) {
      audio.muted = false;
      userWanted = true;
      if (audio.paused) {
        tryPlay();
      }
      saveState();
      return;
    }

    if (audio.paused) {
      userWanted = true;
      audio.muted = false;
      var started = audio.play();
      if (started && typeof started.catch === "function") {
        started.catch(function () {
          setUnavailable();
        });
      }
      saveState();
    } else {
      userWanted = false;
      audio.pause();
      saveState();
    }
  });

  window.setInterval(saveState, 500);
  audio.addEventListener("timeupdate", saveState);
  window.addEventListener("pagehide", saveState);
  window.addEventListener("beforeunload", saveState);
  document.addEventListener("visibilitychange", saveState);
})();
