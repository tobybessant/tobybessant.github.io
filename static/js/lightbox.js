// Product screenshot gallery in a modal <dialog>. Slides sit in a scroll-snap
// track, so swiping is native; this adds the arrows, arrow keys and previews.
document.querySelectorAll("dialog.lightbox").forEach((dialog) => {
  const track = dialog.querySelector(".lightbox-track");
  const slides = [...track.children];
  const previews = [...dialog.querySelectorAll(".lightbox-preview")];
  const prev = dialog.querySelector(".lightbox-prev");
  const next = dialog.querySelector(".lightbox-next");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let current = 0;
  let gliding = false; // mid-way through a scroll that show() started
  let settled;

  function select(index) {
    current = Math.max(0, Math.min(index, slides.length - 1));
    previews.forEach((el, i) => el.setAttribute("aria-current", i === current));
    // aria-disabled rather than disabled, so the button keeps keyboard focus
    prev?.setAttribute("aria-disabled", current === 0);
    next?.setAttribute("aria-disabled", current === slides.length - 1);
  }

  function show(index, behavior = reducedMotion.matches ? "instant" : "smooth") {
    select(index);
    gliding = true;
    track.scrollTo({ left: current * track.clientWidth, behavior });
  }

  // Catch up after a swipe, once the track has come to rest
  track.addEventListener("scroll", () => {
    clearTimeout(settled);
    settled = setTimeout(() => {
      if (!dialog.open) return;
      const index = Math.round(track.scrollLeft / track.clientWidth);
      if (index === current) gliding = false;
      if (!gliding) select(index);
    }, 120);
  });
  ["pointerdown", "touchstart", "wheel"].forEach((type) =>
    track.addEventListener(type, () => (gliding = false), { passive: true }),
  );

  document.querySelectorAll(`[data-lightbox="${dialog.id}"]`).forEach((opener, i) => {
    opener.addEventListener("click", () => {
      dialog.querySelectorAll("img").forEach((img) => (img.loading = "eager"));
      dialog.showModal();
      show(i, "instant");
    });
  });

  prev?.addEventListener("click", () => show(current - 1));
  next?.addEventListener("click", () => show(current + 1));
  previews.forEach((el, i) => el.addEventListener("click", () => show(i)));

  document.addEventListener("keydown", (event) => {
    if (!dialog.open || event.altKey || event.ctrlKey || event.metaKey) return;
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!step) return;
    event.preventDefault();
    show(current + step);
  });

  // Anywhere that isn't a screenshot or a control counts as the backdrop
  dialog.addEventListener("click", (event) => {
    if (event.target.closest(".lightbox-close") || !event.target.closest("img, button")) {
      dialog.close();
    }
  });
});
