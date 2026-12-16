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
