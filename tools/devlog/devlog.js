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
    accentText: "#14212e",
    quote: "#b4929c"
  };

  // CONFIG — folder names and labels.
  // postFolder is relative to this tool page, for example "post/" or "../posts/".
  // On GitHub Pages a static page cannot read the folder, so the page asks the
  // GitHub API for the file list in the same project folder. Leave repo and
  // repoFolder empty to find the current GitHub Pages repo and folder
  // automatically. Set both only to use a fixed repo and folder, for example
  // on a custom domain.
  var CONFIG = {
    postsFile: "post/posts.txt",
    postFolder: "post/",
    repo: "",
    repoFolder: "",
    siteTitle: "Devlog"
  };

  var POST_FILE = /^(\d{4})-(\d{2})-(\d{2})\.md$/;
  var VIDEO_EXT = /\.(mp4|webm|ogv|ogg|mov|m4v)$/i;
  var CACHE_MS = 300000;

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

  function isValidDate(year, month, day) {
    var date = new Date(Date.UTC(year, month - 1, day));
    return (
      date.getUTCFullYear() === year &&
      date.getUTCMonth() === month - 1 &&
      date.getUTCDate() === day
    );
  }

  // The documented rule is one real post per day: yyyy-mm-dd.md.
  function isPostFile(name) {
    var match = POST_FILE.exec(String(name || ""));
    return (
      !!match &&
      isValidDate(Number(match[1]), Number(match[2]), Number(match[3]))
    );
  }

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
  rootStyle.setProperty("--quote", COLORS.quote);

  var siteTitle = document.getElementById("site-title");
  var postList = document.getElementById("post-list");
  var postEl = document.getElementById("post");
  var menuToggle = document.getElementById("post-menu-toggle");
  var menuClose = document.getElementById("post-menu-close");
  var menuBackdrop = document.getElementById("post-menu-backdrop");
  var sideMenu = document.getElementById("post-menu");

  if (!postList || !postEl) {
    return;
  }

  function isMobileMenu() {
    return window.matchMedia("(max-width: 779px)").matches;
  }

  function setMenuOpen(open) {
    if (!menuToggle || !sideMenu) {
      return;
    }
    sideMenu.classList.toggle("is-open", open);
    if (menuBackdrop) {
      menuBackdrop.classList.toggle("is-open", open);
    }
    document.body.classList.toggle("menu-open", open && isMobileMenu());
    menuToggle.setAttribute("aria-expanded", open ? "true" : "false");
    menuToggle.setAttribute("aria-label", open ? "Hide post list" : "Show post list");

    if (open && isMobileMenu()) {
      var target = sideMenu.querySelector(".post-link") || menuClose;
      if (target) {
        window.setTimeout(function () {
          if (sideMenu.classList.contains("is-open")) {
            target.focus();
          }
        }, 0);
      }
    }
  }

  function closeMenu() {
    if (!sideMenu || !sideMenu.classList.contains("is-open")) {
      return;
    }
    var hadFocus = sideMenu.contains(document.activeElement);
    setMenuOpen(false);
    if (hadFocus && menuToggle) {
      menuToggle.focus();
    }
  }

  if (menuToggle && sideMenu) {
    menuToggle.addEventListener("click", function () {
      setMenuOpen(!sideMenu.classList.contains("is-open"));
    });

    if (menuClose) {
      menuClose.addEventListener("click", function () {
        closeMenu();
        menuToggle.focus();
      });
    }

    if (menuBackdrop) {
      menuBackdrop.addEventListener("click", closeMenu);
    }

    document.addEventListener("click", function (event) {
      if (!sideMenu.classList.contains("is-open")) {
        return;
      }
      if (sideMenu.contains(event.target) || menuToggle.contains(event.target)) {
        return;
      }
      closeMenu();
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && sideMenu.classList.contains("is-open")) {
        setMenuOpen(false);
        menuToggle.focus();
      }
    });

    window.addEventListener("resize", function () {
      if (!isMobileMenu()) {
        closeMenu();
      }
    });
  }

  if (siteTitle && CONFIG.siteTitle) {
    siteTitle.textContent = CONFIG.siteTitle;
    document.title = CONFIG.siteTitle;
  }

  var posts = [];
  var activeIndex = -1;

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function resolveSrc(url, basePath) {
    url = String(url || "").trim();
    if (/^(https?:|data:|\/)/i.test(url)) {
      return url;
    }
    return basePath + url.replace(/^\.?\//, "");
  }

  function dateLabelFromFile(file) {
    var match = POST_FILE.exec(file || "");
    if (!match) {
      return String(file || "").replace(/\.md$/i, "");
    }
    var date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
    if (isNaN(date.getTime())) {
      return match[0];
    }
    return date.toLocaleDateString("en-US", {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "UTC"
    });
  }

  // Allow only web, mail, phone, anchor, and relative links in markdown.
  function safeLinkUrl(url) {
    var value = String(url || "").trim();
    if (!value) {
      return "";
    }
    if (/^(https?:|mailto:|tel:)/i.test(value)) {
      return value;
    }
    return value.indexOf(":") === -1 ? value : "";
  }

  // Small markdown reader. Text comes first. Photos and videos collect into
  // a gallery below the text and leave a reference label like [log 1.1] inline.
  function parseMarkdown(source, basePath) {
    var figures = [];
    var title = "";
    var html = [];

    function inline(raw) {
      var tokens = [];
      var codes = [];
      var text = String(raw || "");

      // Protect inline code before formatting, links, and media are parsed.
      text = text.replace(/`([^`]+)`/g, function (match, code) {
        var codeIndex = codes.length;
        codes.push(code);
        return "\uE002" + codeIndex + "\uE003";
      });

      text = text.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, function (match, alt, url) {
        var index = figures.length;
        var video = VIDEO_EXT.test(String(url).split(/[?#]/)[0]);
        figures.push({
          alt: String(alt || "").trim() || (video ? "video " : "photo ") + (index + 1),
          src: resolveSrc(url, basePath),
          type: video ? "video" : "image"
        });
        tokens.push(index);
        return "\uE000" + (tokens.length - 1) + "\uE001";
      });

      text = escapeHtml(text);
      text = text.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
      text = text.replace(/\*([^*]+)\*/g, "<em>$1</em>");
      text = text.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, function (match, label, url) {
        var safeUrl = safeLinkUrl(url);
        if (!safeUrl) {
          return label;
        }
        return '<a href="' + safeUrl + '" target="_blank" rel="noopener">' + label + "</a>";
      });
      text = text.replace(/\uE002(\d+)\uE003/g, function (match, codeIndex) {
        var code = codes[Number(codeIndex)];
        return code !== undefined ? "<code>" + escapeHtml(code) + "</code>" : "";
      });
      text = text.replace(/\uE000(\d+)\uE001/g, function (match, tokenIndex) {
        var fig = figures[tokens[Number(tokenIndex)]];
        if (!fig) {
          return "";
        }
        return '<span class="log-ref">[' + escapeHtml(fig.alt) + "]</span>";
      });

      return text;
    }

    var lines = String(source || "").replace(/\r\n?/g, "\n").split("\n");
    var i = 0;

    function isBlockStart(line) {
      return (
        /^```/.test(line) ||
        /^#{1,6}\s+/.test(line) ||
        /^[-*]\s+/.test(line) ||
        /^\d+[.)]\s+/.test(line) ||
        /^>\s?/.test(line) ||
        /^(-{3,}|\*{3,})\s*$/.test(line)
      );
    }

    while (i < lines.length) {
      var line = lines[i];

      if (!line.trim()) {
        i += 1;
        continue;
      }

      // Fenced code block
      if (/^```/.test(line)) {
        var code = [];
        i += 1;
        while (i < lines.length && !/^```/.test(lines[i])) {
          code.push(lines[i]);
          i += 1;
        }
        i += 1;
        html.push("<pre><code>" + escapeHtml(code.join("\n")) + "</code></pre>");
        continue;
      }

      // Horizontal rule
      if (/^(-{3,}|\*{3,})\s*$/.test(line)) {
        html.push("<hr>");
        i += 1;
        continue;
      }

      // Heading
      var heading = /^(#{1,6})\s+(.*)$/.exec(line);
      if (heading) {
        var level = heading[1].length;
        var headingText = heading[2].trim();
        if (level === 1 && !title) {
          title = headingText;
        } else {
          var tag = level <= 2 ? "h2" : "h3";
          html.push("<" + tag + ">" + inline(headingText) + "</" + tag + ">");
        }
        i += 1;
        continue;
      }

      // Blockquote
      if (/^>\s?/.test(line)) {
        var quote = [];
        while (i < lines.length && /^>\s?/.test(lines[i])) {
          quote.push(lines[i].replace(/^>\s?/, ""));
          i += 1;
        }
        html.push("<blockquote><p>" + inline(quote.join(" ")) + "</p></blockquote>");
        continue;
      }

      // Unordered list
      if (/^[-*]\s+/.test(line)) {
        var ul = [];
        while (i < lines.length && /^[-*]\s+/.test(lines[i])) {
          ul.push("<li>" + inline(lines[i].replace(/^[-*]\s+/, "")) + "</li>");
          i += 1;
        }
        html.push("<ul>" + ul.join("") + "</ul>");
        continue;
      }

      // Ordered list
      if (/^\d+[.)]\s+/.test(line)) {
        var ol = [];
        while (i < lines.length && /^\d+[.)]\s+/.test(lines[i])) {
          ol.push("<li>" + inline(lines[i].replace(/^\d+[.)]\s+/, "")) + "</li>");
          i += 1;
        }
        html.push("<ol>" + ol.join("") + "</ol>");
        continue;
      }

      // Paragraph
      var para = [];
      while (i < lines.length && lines[i].trim() && !isBlockStart(lines[i])) {
        para.push(lines[i].trim());
        i += 1;
      }
      html.push("<p>" + inline(para.join(" ")) + "</p>");
    }

    return {
      title: title,
      html: html.join("\n"),
      figures: figures
    };
  }

  function showMessage(text) {
    postEl.innerHTML = "";
    var p = document.createElement("p");
    p.className = "empty";
    p.textContent = text;
    postEl.appendChild(p);
  }

  function postSlug(post) {
    return String(post.file || "").replace(/\.md$/i, "");
  }

  // Read the post name from the URL hash. Bad escapes fall back to plain text.
  function slugFromHash() {
    var raw = String(window.location.hash || "").replace(/^#/, "");
    if (!raw) {
      return "";
    }
    try {
      return decodeURIComponent(raw);
    } catch (error) {
      return raw;
    }
  }

  // Keep the open post in the URL so a refresh or a shared link opens it again.
  function rememberPost(post) {
    var slug = postSlug(post);
    if (!slug) {
      return;
    }
    if (window.location.hash === "#" + encodeURIComponent(slug)) {
      return;
    }
    try {
      window.history.replaceState(
        window.history.state,
        "",
        window.location.pathname + window.location.search + "#" + encodeURIComponent(slug)
      );
    } catch (error) {
      // Some file:// pages block history changes. The reader still works.
    }
  }

  function renderPost(index) {
    if (index < 0 || index >= posts.length) {
      showMessage("No posts yet.");
      return;
    }
    activeIndex = index;
    var post = posts[index];
    rememberPost(post);

    var buttons = postList.querySelectorAll(".post-link");
    for (var i = 0; i < buttons.length; i += 1) {
      buttons[i].classList.toggle("is-active", Number(buttons[i].dataset.index) === index);
      buttons[i].setAttribute("aria-current", Number(buttons[i].dataset.index) === index ? "page" : "false");
    }

    postEl.innerHTML = "";

    var head = document.createElement("header");
    head.className = "post-head";

    var date = document.createElement("p");
    date.className = "post-date";
    date.textContent = post.dateLabel;

    var heading = document.createElement("h2");
    heading.textContent = post.title || post.dateLabel;
    heading.tabIndex = -1;

    head.appendChild(date);
    head.appendChild(heading);
    postEl.appendChild(head);

    var body = document.createElement("div");
    body.className = "post-body";
    body.innerHTML = post.html;
    postEl.appendChild(body);

    if (post.figures.length > 0) {
      var gallery = document.createElement("section");
      gallery.className = "post-gallery";
      gallery.setAttribute("aria-label", "Photos and videos");

      var galleryTitle = document.createElement("h3");
      galleryTitle.textContent = "Photos and videos";
      gallery.appendChild(galleryTitle);

      var grid = document.createElement("div");
      grid.className = "gallery-list";

      post.figures.forEach(function (fig) {
        var figure = document.createElement("figure");
        var media;

        if (fig.type === "video") {
          media = document.createElement("video");
          media.src = fig.src;
          media.controls = true;
          media.preload = "metadata";
          media.playsInline = true;
          media.setAttribute("aria-label", fig.alt);
        } else {
          media = document.createElement("img");
          media.src = fig.src;
          media.alt = fig.alt;
          media.loading = "lazy";
        }

        var caption = document.createElement("figcaption");
        caption.textContent = fig.alt;

        figure.appendChild(media);
        figure.appendChild(caption);
        grid.appendChild(figure);
      });

      gallery.appendChild(grid);
      postEl.appendChild(gallery);
    }

    if (window.scrollY > 0 && window.innerWidth < 780) {
      postEl.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function renderList() {
    postList.innerHTML = "";

    posts.forEach(function (post, index) {
      var item = document.createElement("li");
      var button = document.createElement("button");
      button.type = "button";
      button.className = "post-link";
      button.dataset.index = String(index);

      var date = document.createElement("span");
      date.className = "post-link-date";
      date.textContent = post.dateLabel;

      var title = document.createElement("span");
      title.className = "post-link-title";
      title.textContent = post.title || post.dateLabel;

      button.appendChild(date);
      button.appendChild(title);

      button.addEventListener("click", function () {
        renderPost(index);
        if (isMobileMenu()) {
          closeMenu();
          var heading = postEl.querySelector(".post-head h2");
          if (heading) {
            heading.focus({ preventScroll: true });
          }
        }
      });

      item.appendChild(button);
      postList.appendChild(item);
    });

    if (menuToggle) {
      menuToggle.hidden = false;
    }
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
      if (isPostFile(href)) {
        files.push(href);
      }
    }
    return uniqueFiles(files);
  }

  function listFromDirectory() {
    return fetch(CONFIG.postFolder, { cache: "no-store" })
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
    var pageFolder = pageParts.join("/") + "/" + CONFIG.postFolder;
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
      var projectFolder = pageParts.slice(1).join("/") + "/" + CONFIG.postFolder;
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
          cached = readCache("devlog:" + url);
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
                return item && item.type === "file" && isPostFile(item.name);
              })
              .map(function (item) {
                return item.name;
              })
          );
          if (files.length > 0) {
            writeCache("devlog:" + url, files);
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

  // Optional list. Used as a fallback for hosts that cannot list folders.
  function parsePostList(text) {
    return String(text || "")
      .split(/\r?\n/)
      .map(function (line) {
        return line.trim();
      })
      .filter(function (line) {
        return line && line.charAt(0) !== "#" && isPostFile(line.replace(/^\.?\//, "").replace(/^post\//i, ""));
      })
      .map(function (line) {
        return line.replace(/^\.?\//, "").replace(/^post\//i, "");
      })
      .filter(function (file) {
        return file && !/[\\/]/.test(file) && file !== "." && file !== "..";
      });
  }

  function listFromManifest() {
    return fetch(CONFIG.postsFile, { cache: "no-store" })
      .then(function (response) {
        return response.ok ? response.text() : "";
      })
      .then(parsePostList)
      .catch(function () {
        return [];
      });
  }

  // Find posts without running a script:
  // 1. folder listing (local server or autoindex host),
  // 2. GitHub API (GitHub Pages),
  // 3. post/posts.txt (fallback for other static hosts).
  function discoverPosts() {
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
        if (files.length > 0) {
          return files;
        }
        return listFromManifest();
      });
  }

  function loadPosts() {
    discoverPosts()
      .then(function (files) {
        if (files.length === 0) {
          showMessage("No posts yet. Add a file named yyyy-mm-dd.md inside post/.");
          return null;
        }
        files.sort(function (a, b) {
          return b.localeCompare(a);
        });

        return Promise.all(
          files.map(function (file) {
            return fetch(CONFIG.postFolder + encodeURIComponent(file), { cache: "no-store" })
              .then(function (response) {
                if (!response.ok) {
                  throw new Error("Missing " + file);
                }
                return response.text();
              })
              .then(function (source) {
                var parsed = parseMarkdown(source, CONFIG.postFolder);
                return {
                  file: file,
                  dateLabel: dateLabelFromFile(file),
                  title: parsed.title || dateLabelFromFile(file),
                  html: parsed.html,
                  figures: parsed.figures
                };
              })
              .catch(function () {
                return null;
              });
          })
        ).then(function (loaded) {
          return loaded.filter(Boolean);
        });
      })
      .then(function (loaded) {
        if (!loaded) {
          return;
        }
        if (loaded.length === 0) {
          showMessage("Could not load the post files inside post/.");
          return;
        }
        posts = loaded;
        renderList();

        var wanted = slugFromHash();
        var start = 0;
        if (wanted) {
          for (var i = 0; i < posts.length; i += 1) {
            if (postSlug(posts[i]) === wanted) {
              start = i;
              break;
            }
          }
        }
        renderPost(start);
      })
      .catch(function () {
        showMessage("Could not load posts. Check the .md files inside post/.");
      });
  }

  // A hash typed by hand, or a browser history move, picks the matching post.
  window.addEventListener("hashchange", function () {
    if (!posts.length) {
      return;
    }
    var wanted = slugFromHash();
    for (var i = 0; i < posts.length; i += 1) {
      if (postSlug(posts[i]) === wanted) {
        if (i !== activeIndex) {
          renderPost(i);
        }
        return;
      }
    }
  });

  loadPosts();
})();
