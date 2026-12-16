window.PROJECTS = [

];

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

  var embedded = false;
  try {
    embedded = window.self !== window.top;
  } catch (error) {
    embedded = true;
  }

  if (embedded) {
    var backLink = document.querySelector(".topbar .back");
    if (backLink) {
      backLink.addEventListener("click", function (event) {
        event.preventDefault();
        window.parent.postMessage({ type: "hm:close-showcase" }, window.location.origin);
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
    window.history.replaceState({ category: category }, "", url);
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

  function openDetail(project) {
    sheetTitle.textContent = nameOf(project);
    sheetCategory.textContent = categoryOf(project);
    sheetCategory.hidden = !project.category;
    sheetText.textContent = project.desc || "";
    sheetText.hidden = !project.desc;

    renderGallery(project);

    if (project.url) {
      sheetLink.href = project.url;
      sheetLink.hidden = false;
    } else {
      sheetLink.hidden = true;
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
