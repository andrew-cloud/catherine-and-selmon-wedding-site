/**
 * Hero photos — lets guests pick up the scattered prints behind the
 * letter and move them around anywhere in the hero, including over the
 * names and date on the dark band, across the full page width. The one
 * you grab comes to the top of the pile, above the letter card, and
 * stays there when dropped. Positions aren't saved; every visit starts
 * from the original scatter, with each print's tilt shuffled slightly.
 *
 * While a print is moving it swings very slightly, like a card held at
 * the top: it leans away from the direction of travel, then wobbles
 * back to its resting angle when it slows down or is let go.
 */
(function () {
  var stage = document.querySelector(".hero__stage");
  var hero = document.querySelector(".hero");
  if (!stage || !window.PointerEvent) return;

  var top = 10;
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Swing tuning: degrees of lean per px/ms of sideways speed, the most
  // it will ever lean, and the spring that pulls it back upright.
  var LEAN = 2, MAX_LEAN = 3, STIFFNESS = 0.12, DAMPING = 0.3;

  // Each visit, nudge every print's angle a few degrees either way from
  // its laid-out tilt, so the pile looks freshly tossed down rather than
  // arranged. The spread stays small enough that nothing jumps far.
  var JITTER = 5; // max degrees added or taken away
  stage.querySelectorAll(".hero__photo").forEach(function (photo) {
    var base = parseFloat(getComputedStyle(photo).getPropertyValue("--r")) || 0;
    var nudge = (Math.random() * 2 - 1) * JITTER;
    photo.style.setProperty("--r", (base + nudge).toFixed(1) + "deg");
  });

  stage.querySelectorAll(".hero__photo").forEach(function (photo) {
    var img = photo.querySelector("img");
    if (img) img.draggable = false;

    var dx = 0, dy = 0, startX = 0, startY = 0, baseDx = 0, baseDy = 0, bounds = null;
    var angle = 0, spin = 0, vx = 0, lastX = 0, lastT = 0, frame = 0, prevT = 0;

    // Spring step: the angle chases a target lean set by sideways speed
    // (zero once the print stops or is dropped) and overshoots a touch.
    function tick(t) {
      var dt = Math.min(t - (prevT || t), 32) || 16;
      prevT = t;
      if (bounds && t - lastT > 60) vx = 0; // pointer resting: settle
      vx *= Math.pow(0.9, dt / 16);
      var target = Math.max(-MAX_LEAN, Math.min(MAX_LEAN, -vx * LEAN));
      var f = dt / 16; // per-frame units, so it feels the same at any refresh rate
      spin += ((target - angle) * STIFFNESS - spin * DAMPING) * f;
      angle += spin * f;
      photo.style.setProperty("--swing", angle.toFixed(3) + "deg");
      if (bounds || Math.abs(angle) > 0.02 || Math.abs(spin) > 0.002) {
        frame = requestAnimationFrame(tick);
      } else {
        angle = spin = 0; frame = 0; prevT = 0;
        photo.style.removeProperty("--swing");
      }
    }
    function startSwing() {
      if (!reduceMotion && !frame) frame = requestAnimationFrame(tick);
    }

    photo.addEventListener("pointerdown", function (e) {
      if (e.button !== 0) return;
      e.preventDefault();
      photo.setPointerCapture(e.pointerId);
      photo.classList.add("is-dragging");
      photo.style.zIndex = ++top;

      // Prints can roam the whole hero: the full width of the page, from
      // the top of the dark band (over the names and date) down to the
      // end of this section.
      var r = photo.getBoundingClientRect();
      var area = (hero || stage).getBoundingClientRect();
      var maxLeft = document.documentElement.clientWidth;
      bounds = {
        minX: Math.max(area.left, 0) - r.left, maxX: Math.min(area.right, maxLeft) - r.right,
        minY: area.top - r.top, maxY: area.bottom - r.bottom
      };
      startX = e.clientX; startY = e.clientY;
      baseDx = dx; baseDy = dy;
      lastX = e.clientX; lastT = e.timeStamp; vx = 0;
      startSwing();
    });

    photo.addEventListener("pointermove", function (e) {
      if (!bounds) return;
      var mx = Math.min(Math.max(e.clientX - startX, bounds.minX), bounds.maxX);
      var my = Math.min(Math.max(e.clientY - startY, bounds.minY), bounds.maxY);
      dx = baseDx + mx; dy = baseDy + my;
      photo.style.setProperty("--dx", dx + "px");
      photo.style.setProperty("--dy", dy + "px");

      var dt = e.timeStamp - lastT;
      if (dt > 0) {
        // Smooth the measured speed so one jittery event doesn't jerk it
        vx = vx * 0.7 + ((e.clientX - lastX) / dt) * 0.3;
        lastX = e.clientX; lastT = e.timeStamp;
      }
    });

    function drop() {
      bounds = null;
      photo.classList.remove("is-dragging");
    }
    photo.addEventListener("pointerup", drop);
    photo.addEventListener("pointercancel", drop);
  });
})();
