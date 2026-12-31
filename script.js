/* ---------- Showcase projects ---------- */
/* Edit this list to add or change projects. Each item is one project. */
window.PROJECTS = [
  {
     name: "FreeFall",
     category: "game",
     cover: "https://img.itch.zone/aW1nLzMwNzc5MjY5LnBuZw==/315x250%23c/eSMLfg.png",
     desc: "An autumn leaf has fall indefinitely into the void.",
     url: "https://hungermonster.itch.io/freefall"
  },

  {
     name: "Lit And Run",
     category: "game",
     cover: "https://img.itch.zone/aW1nLzMzNjEyODU5LnBuZw==/315x250%23c/PX3rQ1.png",
     desc: "Lit the altar, and run to the exit ASAP!",
     url: "https://hungermonster.itch.io/litandrun"
  },

  {
    name: "Tale of the demons Album",
    category: "music",
    cover: "https://img.itch.zone/aW1nLzMzNzU4Mjk5LnBuZw==/347x500/n0eUsI.png",
    desc: "The music is not just a 'music'",
    url: "https://hungermonster.itch.io/tale-of-the-demons-album"
  },
];

/* ---------- Home page: live clock and email button ---------- */
(function () {
  "use strict";

  var clock = document.getElementById("time");

  if (clock) {
    var formatter = new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Jakarta",
      hour: "numeric",
      minute: "2-digit",
      second: "2-digit",
      hour12: true
    });

    var tick = function () {
      clock.textContent = formatter.format(new Date());
    };

    tick();
    window.setInterval(tick, 1000);
  }

  var button = document.querySelector(".card--email");

  if (!button) {
    return;
  }

  var email = (button.dataset.email || "").trim();
  var subject = button.dataset.subject || "Hello";
  var label = button.textContent;
  var busy = false;

  function fallbackCopy(text) {
    var field = document.createElement("textarea");
    field.value = text;
    field.setAttribute("readonly", "");
    field.style.position = "fixed";
    field.style.top = "-9999px";
    document.body.appendChild(field);
    field.select();
    var ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (error) {
      ok = false;
    }
    document.body.removeChild(field);
    return ok;
  }

  function copyEmail() {
    if (!email) {
      return Promise.resolve(false);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(email).then(
        function () {
          return true;
        },
        function () {
          return fallbackCopy(email);
        }
      );
    }
    return Promise.resolve(fallbackCopy(email));
  }

  button.addEventListener("click", function () {
    if (!email || busy) {
      return;
    }
    busy = true;

    copyEmail().then(function (copied) {
      button.textContent = copied ? "Email copied!" : "Opening email...";
      window.setTimeout(function () {
        button.textContent = label;
        busy = false;
      }, 1600);

      window.location.href =
        "mailto:" + email + "?subject=" + encodeURIComponent(subject);
    });
  });
})();

/* ---------- Home page: showcase layer ---------- */
(function () {
  "use strict";

  var layer = document.getElementById("showcase-layer");
  var frame = document.getElementById("showcase-frame");
  var link = document.querySelector('a[href="showcase/"]');

  if (!layer || !frame || !link || !window.history || !window.history.pushState) {
    return;
  }

  var opened = false;

  // The showcase is sandboxed, so its origin can be "null". The frame proves
  // who it is by sending the message from its own window, and the parent checks
  // event.source before it acts. This host message lets the frame know that it
  // is inside the overlay and not inside a foreign page.
  function announceFrame() {
    if (frame.contentWindow) {
      frame.contentWindow.postMessage({ type: "hm:showcase-host" }, "*");
    }
  }

  frame.addEventListener("load", announceFrame);

  function openShowcase(pushUrl) {
    if (!opened) {
      if (!frame.getAttribute("src")) {
        frame.setAttribute("src", "showcase/");
      } else {
        announceFrame();
      }
      layer.hidden = false;
      document.body.classList.add("showcase-open");
      opened = true;
    }
    if (pushUrl) {
      try {
        window.history.pushState({ showcase: true }, "", "showcase/");
      } catch (error) {
        // History can be blocked on file:// or restricted contexts. The layer still opens.
      }
    }
  }

  function closeShowcase() {
    if (!opened) {
      return;
    }
    layer.hidden = true;
    document.body.classList.remove("showcase-open");
    opened = false;
  }

  link.addEventListener("click", function (event) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }
    event.preventDefault();
    openShowcase(true);
  });

  window.addEventListener("popstate", function () {
    if (window.history.state && window.history.state.showcase) {
      openShowcase(false);
    } else {
      closeShowcase();
    }
  });

  window.addEventListener("message", function (event) {
    if (!event.data || event.data.type !== "hm:close-showcase") {
      return;
    }
    if (event.source !== frame.contentWindow) {
      return;
    }
    if (window.history.state && window.history.state.showcase) {
      window.history.back();
    } else {
      closeShowcase();
    }
  });
})();

/* ---------- Showcase page ---------- */
(function () {
  "use strict";

  var projects = Array.isArray(window.PROJECTS) ? window.PROJECTS : [];

  var grid = document.getElementById("grid");
  var filters = document.getElementById("filters");
  var empty = document.getElementById("empty");
  var sheet = document.getElementById("detail");
  var sheetTitle = document.getElementById("detail-title");
  var sheetCategory = document.getElementById("detail-category");
  var sheetText = document.getElementById("detail-text");
  var sheetGallery = document.getElementById("detail-gallery");
  var sheetLink = document.getElementById("detail-link");
  var sheetClose = document.getElementById("detail-close");

  if (
    !grid ||
    !filters ||
    !empty ||
    !sheet ||
    !sheetTitle ||
    !sheetCategory ||
    !sheetText ||
    !sheetGallery ||
    !sheetLink ||
    !sheetClose
  ) {
    return;
  }

  var embedded = false;
  try {
    embedded = window.self !== window.top;
  } catch (error) {
    embedded = true;
  }

  // The overlay is our own parent; a foreign page may embed the showcase too.
  // Only intercept Back for our own overlay. A sandboxed iframe has an opaque
  // origin, so the parent also sends a host message that the child listens for.
  var hostedByParent = false;
  var sameOriginParent = false;
  try {
    sameOriginParent =
      embedded && window.parent.location.origin === window.location.origin;
  } catch (error) {
    sameOriginParent = false;
  }

  if (embedded) {
    window.addEventListener("message", function (event) {
      if (!event.data || event.data.type !== "hm:showcase-host") {
        return;
      }
      if (event.source !== window.parent) {
        return;
      }
      hostedByParent = true;
    });

    var backLink = document.querySelector(".topbar .back");
    if (backLink) {
      backLink.addEventListener("click", function (event) {
        if (!hostedByParent && !sameOriginParent) {
          // Foreign embed: let the normal link work inside the iframe.
          return;
        }
        event.preventDefault();
        window.parent.postMessage({ type: "hm:close-showcase" }, "*");
      });
    }
  }

  function nameOf(project) {
    return String(project.name || "Untitled");
  }

  function categoryOf(project) {
    return String(project.category || "").toLowerCase().trim();
  }

  function assetPath(path) {
    if (!path) {
      return "";
    }
    path = String(path).trim();
    if (/^(https?:)?\/\//i.test(path) || /^data:/i.test(path) || path.charAt(0) === "/") {
      return path;
    }
    return "../" + path.replace(/^\.?\//, "");
  }

  function coverOf(project) {
    return assetPath(project.cover || "");
  }

  function isVideoFile(path) {
    return /\.(mp4|webm|ogv|ogg|mov|m4v)(\?|#|$)/i.test(String(path));
  }

  function previewsOf(project) {
    var list = Array.isArray(project.previews) ? project.previews : [];
    var result = [];

    list.forEach(function (item) {
      if (!item) {
        return;
      }
      var src = assetPath(typeof item === "string" ? item : item.src);
      if (!src) {
        return;
      }
      var type = typeof item === "string" ? "" : item.type;
      if (!type) {
        type = isVideoFile(src) ? "video" : "image";
      }
      result.push({
        type: type === "video" ? "video" : "image",
        src: src,
        poster: typeof item === "string" ? "" : assetPath(item.poster),
        alt: (typeof item === "string" ? "" : item.alt) || nameOf(project) + " preview"
      });
    });

    if (!result.length) {
      var cover = coverOf(project);
      if (cover) {
        result.push({ type: "image", src: cover, poster: "", alt: "Cover of " + nameOf(project) });
      }
    }

    return result;
  }

  function refreshGallery() {
    sheetGallery.hidden = sheetGallery.childElementCount === 0;
  }

  function dropFrame(frame) {
    frame.remove();
    refreshGallery();
  }

  function renderGallery(project) {
    sheetGallery.textContent = "";

    previewsOf(project).forEach(function (preview, index) {
      var frame = document.createElement("div");
      frame.className = "preview";

      if (preview.type === "video") {
        var video = document.createElement("video");
        video.src = preview.src;
        video.controls = true;
        video.playsInline = true;
        video.preload = "metadata";
        video.setAttribute("aria-label", preview.alt + ", video " + (index + 1));
        if (preview.poster) {
          video.poster = preview.poster;
        }
        video.addEventListener("error", function () {
          dropFrame(frame);
        });
        frame.appendChild(video);
      } else {
        var img = document.createElement("img");
        img.src = preview.src;
        img.alt = preview.alt;
        img.width = 760;
        img.height = 428;
        img.loading = "lazy";
        img.addEventListener("error", function () {
          dropFrame(frame);
        });
        frame.appendChild(img);
      }

      sheetGallery.appendChild(frame);
    });

    refreshGallery();
  }

  function stopVideos() {
    var videos = sheetGallery.querySelectorAll("video");
    Array.prototype.forEach.call(videos, function (video) {
      video.pause();
    });
  }

  var categories = [];
  projects.forEach(function (project) {
    var name = categoryOf(project);
    if (name && categories.indexOf(name) === -1) {
      categories.push(name);
    }
  });
  categories.sort();

  var active = "all";
  var buttons = [];
  var tiles = [];

  function categoryFromUrl() {
    var value = new URLSearchParams(window.location.search).get("category");
    if (!value) {
      return "all";
    }
    value = value.toLowerCase().trim();
    return categories.indexOf(value) === -1 ? "all" : value;
  }

  function setUrl(category) {
    var url = new URL(window.location.href);
    if (category === "all") {
      url.searchParams.delete("category");
    } else {
      url.searchParams.set("category", category);
    }
    try {
      window.history.replaceState({ category: category }, "", url);
    } catch (error) {
      // A sandboxed embed can block history changes. Filtering still works.
    }
  }

  function makeFilter(value, label) {
    var button = document.createElement("button");
    button.type = "button";
    button.className = "filter";
    button.dataset.category = value;
    button.textContent = label;
    button.setAttribute("aria-pressed", "false");
    button.addEventListener("click", function () {
      apply(value, true);
    });
    filters.appendChild(button);
    buttons.push(button);
  }

  function buildTile(project) {
    var item = document.createElement("li");
    item.className = "tile";
    item.dataset.category = categoryOf(project);

    var button = document.createElement("button");
    button.type = "button";
    button.className = "tile__button";
    button.setAttribute("aria-label", "Open " + nameOf(project));

    var cover = coverOf(project);
    if (cover) {
      var thumb = document.createElement("img");
      thumb.className = "tile__thumb";
      thumb.src = cover;
      thumb.alt = "";
      thumb.width = 104;
      thumb.height = 104;
      thumb.loading = "lazy";
      thumb.addEventListener("error", function () {
        thumb.remove();
      });
      button.appendChild(thumb);
    }

    var name = document.createElement("span");
    name.className = "tile__name";
    name.textContent = nameOf(project);
    button.appendChild(name);

    if (item.dataset.category) {
      var category = document.createElement("span");
      category.className = "tile__category";
      category.textContent = item.dataset.category;
      button.appendChild(category);
    }

    button.addEventListener("click", function () {
      openDetail(project);
    });

    item.appendChild(button);
    grid.appendChild(item);
    tiles.push(item);
  }

  function safeProjectUrl(value) {
    var url = String(value || "").trim();
    return /^https?:\/\//i.test(url) ? url : "";
  }

  function openDetail(project) {
    sheetTitle.textContent = nameOf(project);
    sheetCategory.textContent = categoryOf(project);
    sheetCategory.hidden = !project.category;
    sheetText.textContent = project.desc || "";
    sheetText.hidden = !project.desc;

    renderGallery(project);

    var projectUrl = safeProjectUrl(project.url);
    if (projectUrl) {
      sheetLink.href = projectUrl;
      sheetLink.hidden = false;
    } else {
      sheetLink.hidden = true;
      sheetLink.removeAttribute("href");
    }

    sheet.showModal();
  }

  function apply(category, updateUrl) {
    active = categories.indexOf(category) === -1 ? "all" : category;

    tiles.forEach(function (item) {
      var show = active === "all" || item.dataset.category === active;
      item.hidden = !show;
    });

    buttons.forEach(function (button) {
      button.setAttribute(
        "aria-pressed",
        button.dataset.category === active ? "true" : "false"
      );
    });

    empty.hidden = tiles.some(function (item) {
      return !item.hidden;
    });

    if (updateUrl) {
      setUrl(active);
    }
  }

  makeFilter("all", "All");
  categories.forEach(function (category) {
    makeFilter(category, category.charAt(0).toUpperCase() + category.slice(1));
  });

  projects.forEach(buildTile);

  sheetClose.addEventListener("click", function () {
    sheet.close();
  });

  sheet.addEventListener("close", stopVideos);

  apply(categoryFromUrl(), false);
})();

/* ---------- Tool hub page ---------- */
(function () {
  "use strict";

  // Tool list. Add one object to add one tool card.
  // zipPath is the file the button downloads. tryPath is the live preview page.
  var TOOLS = [
    {
      name: "MusicHub",
      desc: "Simple music preview player for itch.io projects. A centered card with a big round play button, pill progress bar, loop and mute controls, and a track list with durations.",
      tryPath: "musichub/",
      zipPath: "musichub/musichub.zip"
    },
    {
      name: "Devlog",
      desc: "Daily markdown devlog. One post per day as yyyy-mm-dd.md. Text comes first and photos show below with reference labels.",
      tryPath: "devlog/",
      zipPath: "devlog/devlog.zip"
    }
  ];

  var list = document.getElementById("tool-list");
  var fallback = document.getElementById("fallback");

  if (!list) {
    return;
  }

  if (!Array.isArray(TOOLS) || TOOLS.length === 0) {
    if (fallback) {
      fallback.hidden = false;
      fallback.textContent = "No tools yet.";
    }
    return;
  }

  TOOLS.forEach(function (tool) {
    var item = document.createElement("li");
    item.className = "tool-card";

    var title = document.createElement("h2");
    title.textContent = tool.name || "Tool";

    var desc = document.createElement("p");
    desc.className = "tool-desc";
    desc.textContent = tool.desc || "";

    var actions = document.createElement("div");
    actions.className = "tool-actions";

    if (tool.tryPath) {
      var tryLink = document.createElement("a");
      tryLink.className = "btn btn--ghost";
      tryLink.href = tool.tryPath;
      tryLink.textContent = "Try it";
      actions.appendChild(tryLink);
    }

    var zipLink = document.createElement("a");
    zipLink.className = "btn btn--accent";
    zipLink.href = tool.zipPath;
    zipLink.setAttribute("download", "");
    zipLink.textContent = "Download .zip";
    actions.appendChild(zipLink);

    item.appendChild(title);
    item.appendChild(desc);
    item.appendChild(actions);
    list.appendChild(item);
  });
})();
