/*
 * Dexisphere website chat loader.
 *
 *   <script src="https://app.dexisphere.com/widget.js" data-key="dxw_…" async></script>
 *
 * Adds one iframe (app.dexisphere.com/widget/{key}) in the bottom corner. The
 * page inside draws the launcher and the chat and tells this script, by
 * postMessage, when it opens or closes so the frame can be resized. Nothing
 * else on the host page is touched.
 */
(function () {
  "use strict";

  var script = document.currentScript || document.querySelector('script[src*="/widget.js"][data-key]');
  if (!script || window.__dexisphereWidget) return;
  window.__dexisphereWidget = true;

  var key = script.getAttribute("data-key");
  if (!key) return;

  var base = new URL(script.src).origin;
  var CLOSED = { w: 280, h: 88 };
  var OPEN = { w: 400, h: 640 };

  var frame = document.createElement("iframe");
  frame.src = base + "/widget/" + encodeURIComponent(key) + "?page=" + encodeURIComponent(location.href);
  frame.title = "Chat";
  frame.setAttribute("allow", "clipboard-write");

  var style = frame.style;
  style.position = "fixed";
  style.bottom = "0";
  style.right = "0";
  style.border = "0";
  style.background = "transparent";
  style.colorScheme = "normal";
  style.zIndex = "2147483000";
  style.display = "none";

  var side = "right";
  var GAP = 16;

  function size(open) {
    var phone = window.innerWidth < 480;
    var full = open && phone;
    // Open on a desktop it floats off the corner; full screen on a phone.
    var gap = open && !full ? GAP : 0;
    style.bottom = gap + "px";
    style.left = side === "left" ? gap + "px" : "auto";
    style.right = side === "left" ? "auto" : gap + "px";
    if (full) {
      style.width = "100%";
      style.height = "100%";
      return;
    }
    var s = open ? OPEN : CLOSED;
    style.width = Math.min(s.w, window.innerWidth - gap * 2) + "px";
    style.height = Math.min(s.h, window.innerHeight - gap * 2) + "px";
  }

  var isOpen = false;

  window.addEventListener("message", function (event) {
    if (event.origin !== base || event.source !== frame.contentWindow) return;
    var data = event.data || {};
    if (data.source !== "dexisphere-widget") return;
    isOpen = !!data.open;
    side = data.position === "left" ? "left" : "right";
    style.display = "block";
    size(isOpen);
  });

  window.addEventListener("resize", function () {
    if (style.display !== "none") size(isOpen);
  });

  function mount() {
    size(false);
    document.body.appendChild(frame);
  }

  if (document.body) mount();
  else document.addEventListener("DOMContentLoaded", mount);
})();
