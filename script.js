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

    copyEmail().then(function () {
      button.textContent = "Email copied!";
      window.setTimeout(function () {
        button.textContent = label;
        busy = false;
      }, 1600);

      window.location.href =
        "mailto:" + email + "?subject=" + encodeURIComponent(subject);
    });
  });
})();

(function () {
  "use strict";

  var layer = document.getElementById("showcase-layer");
  var frame = document.getElementById("showcase-frame");
  var link = document.querySelector('a[href="showcase/"]');

  if (!layer || !frame || !link || !window.history || !window.history.pushState) {
    return;
  }

  var opened = false;

  function openShowcase(pushUrl) {
    if (!opened) {
      if (!frame.getAttribute("src")) {
        frame.setAttribute("src", "showcase/");
      }
      layer.hidden = false;
      document.body.classList.add("showcase-open");
      opened = true;
    }
    if (pushUrl) {
      window.history.pushState({ showcase: true }, "", "showcase/");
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
    closeShowcase();
  });

  window.addEventListener("message", function (event) {
    if (event.origin !== window.location.origin) {
      return;
    }
    if (event.data && event.data.type === "hm:close-showcase") {
      if (window.history.state && window.history.state.showcase) {
        window.history.back();
      } else {
        closeShowcase();
      }
    }
  });
})();
