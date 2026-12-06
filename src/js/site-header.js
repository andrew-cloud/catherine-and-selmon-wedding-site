/**
 * Site header — measures the header so the hero and anchor jumps can
 * leave room for it (--header-h), and gives it a solid fill just
 * before the couple's names scroll up underneath it, so the nav never
 * sits on top of them.
 */
(function () {
  var header = document.querySelector(".site-header");
  if (!header) return;
  var root = document.documentElement;
  var names = document.querySelector(".hero__names");
  var GAP = 16; // px of warning before the names reach the bar

  function measure() {
    root.style.setProperty("--header-h", header.offsetHeight + "px");
  }
  measure();
  window.addEventListener("resize", measure);

  if (!names) return;
  function update() {
    var solid = names.getBoundingClientRect().top <= header.offsetHeight + GAP;
    header.classList.toggle("is-solid", solid);
  }
  update();
  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
})();
