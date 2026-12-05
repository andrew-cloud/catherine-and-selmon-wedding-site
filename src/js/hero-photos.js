/**
 * Hero photos — lets guests pick up the scattered prints behind the
 * letter and move them around. Prints can go anywhere in the ivory area
 * under the dark band, across the full page width. The one you grab
 * comes to the top of the pile, above the letter card, and stays there
 * when dropped. Positions aren't saved; every visit starts from the
 * original scatter.
 */
(function () {
  var stage = document.querySelector(".hero__stage");
  var band = document.querySelector(".hero__band");
  var hero = document.querySelector(".hero");
  if (!stage || !window.PointerEvent) return;

  var top = 10;

  stage.querySelectorAll(".hero__photo").forEach(function (photo) {
    var img = photo.querySelector("img");
    if (img) img.draggable = false;

    var dx = 0, dy = 0, startX = 0, startY = 0, baseDx = 0, baseDy = 0, bounds = null;

    photo.addEventListener("pointerdown", function (e) {
      if (e.button !== 0) return;
      e.preventDefault();
      photo.setPointerCapture(e.pointerId);
      photo.classList.add("is-dragging");
      photo.style.zIndex = ++top;

      // Prints can roam the whole width of the page (not just the
      // content column), from the bottom of the dark band down to the
      // end of this section.
      var r = photo.getBoundingClientRect();
      var area = (hero || stage).getBoundingClientRect();
      var s = stage.getBoundingClientRect();
      var minTop = band ? band.getBoundingClientRect().bottom : s.top;
      var maxLeft = document.documentElement.clientWidth;
      bounds = {
        minX: Math.max(area.left, 0) - r.left, maxX: Math.min(area.right, maxLeft) - r.right,
        minY: minTop - r.top, maxY: area.bottom - r.bottom
      };
      startX = e.clientX; startY = e.clientY;
      baseDx = dx; baseDy = dy;
    });

    photo.addEventListener("pointermove", function (e) {
      if (!bounds) return;
      var mx = Math.min(Math.max(e.clientX - startX, bounds.minX), bounds.maxX);
      var my = Math.min(Math.max(e.clientY - startY, bounds.minY), bounds.maxY);
      dx = baseDx + mx; dy = baseDy + my;
      photo.style.setProperty("--dx", dx + "px");
      photo.style.setProperty("--dy", dy + "px");
    });

    function drop() {
      bounds = null;
      photo.classList.remove("is-dragging");
    }
    photo.addEventListener("pointerup", drop);
    photo.addEventListener("pointercancel", drop);
  });
})();
