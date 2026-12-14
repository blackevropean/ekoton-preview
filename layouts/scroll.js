(() => {
  const cover = document.querySelector(".cover");
  const story = document.querySelector(".story");
  const panels = Array.from(story.querySelectorAll(".story-panel"));
  const pictures = panels.map(panel => panel.querySelector(".frame"));
  const motion = matchMedia("(prefers-reduced-motion: no-preference)");
  const clamp = value => Math.max(0, Math.min(1, value));
  const easeOut = value => 1 - (1 - clamp(value)) ** 2;
  const progress = (element, name, value) => {
    const next = clamp(value).toFixed(4);
    if (element.style.getPropertyValue(name) !== next) {
      element.style.setProperty(name, next);
    }
  };

  let frame;
  function paint() {
    frame = null;
    const viewport = window.innerHeight;
    const coverBounds = cover.getBoundingClientRect();
    const storyTop = story.getBoundingClientRect().top;
    // У закреплённых панорам видимая позиция меняется, высота в потоке сохраняется.
    const pinned = getComputedStyle(panels[0]).position === "sticky";
    let flowTop = storyTop;
    const positions = panels.map((panel, index) => {
      const top = pinned ? flowTop : storyTop + panel.offsetTop;
      const height = panel.offsetHeight;
      flowTop += height;
      const picture = pictures[index];
      return {top, height, imageTop: top + picture.offsetTop, imageHeight: picture.offsetHeight};
    });

    progress(cover, "--away", -coverBounds.top / coverBounds.height);
    let column = 0;
    panels.forEach((panel, index) => {
      const {top, height, imageTop, imageHeight} = positions[index];
      const next = positions[index + 1];
      if (pinned) {
        progress(panel, "--covered", next ? 1 - next.top / height : 0);
        return;
      }
      column = positions[index - 1]?.top === top ? column + 1 : 0;
      const duration = Math.min(viewport * .38, height * .8);
      const reveal = Math.min(viewport * .45, imageHeight);
      const delay = column * .14;
      progress(panel, "--enter", easeOut((viewport - top) / duration - delay));
      progress(panel, "--reveal", easeOut((viewport - imageTop) / reveal - delay));
    });
  }

  function schedule() {
    if (motion.matches && frame == null) frame = requestAnimationFrame(paint);
  }
  const resize = new ResizeObserver(schedule);
  function updateMotion() {
    if (motion.matches) {
      window.addEventListener("scroll", schedule, {passive: true});
      window.addEventListener("resize", schedule);
      resize.observe(cover);
      resize.observe(story);
      schedule();
    } else {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      resize.disconnect();
      cancelAnimationFrame(frame);
      frame = null;
    }
  }

  motion.addEventListener("change", updateMotion);
  updateMotion();
})();
