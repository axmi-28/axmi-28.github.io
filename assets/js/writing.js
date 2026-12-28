// Writings page: tag filter, plus the image rail that follows the reader.
(() => {
  const page = document.querySelector(".writing-page");
  if (!page) return;

  const filters = page.querySelector(".writing-filters");
  const buttons = [...filters.querySelectorAll("button")];
  const tagged = [...page.querySelectorAll("[data-tag]")];
  const rail = page.querySelector(".writing-rail");
  const links = rail ? [...rail.querySelectorAll("a")] : [];
  const entries = links.map((link) => ({
    link,
    item: link.closest("li"),
    article: document.getElementById(link.hash.slice(1)),
  }));
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
  let current = null;

  const follow = () => {
    // The piece in focus is the last one to have crossed this reading line.
    const line = window.innerHeight * 0.35;
    const visible = entries.filter(({ article }) => !article.hidden);
    if (!visible.length) return;

    const boxes = visible.map(({ article }) => article.getBoundingClientRect());
    let index = 0;
    boxes.forEach((box, i) => {
      if (box.top <= line) index = i;
    });
    const active = visible[index];
    const progress = Math.min(1, Math.max(0, (line - boxes[index].top) / boxes[index].height));
    active.link.style.setProperty("--progress", progress.toFixed(3));

    if (active === current) return;
    current = active;
    entries.forEach(({ link }) => link.removeAttribute("aria-current"));
    active.link.setAttribute("aria-current", "true");

    // Keep a little of the previous image in view above the active one.
    const offset = active.item.offsetTop - rail.clientHeight * 0.2;
    rail.scrollTo({ top: Math.max(0, offset), behavior: calm.matches ? "auto" : "smooth" });
  };

  let queued = false;
  const queueFollow = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      follow();
    });
  };

  const applyFilter = (wanted, updateUrl) => {
    const tag = buttons.some((button) => button.dataset.filter === wanted) ? wanted : "";
    buttons.forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.filter === tag)));
    tagged.forEach((element) => {
      element.hidden = tag !== "" && element.dataset.tag !== tag;
    });
    if (updateUrl) {
      history.replaceState(null, "", tag ? `?tag=${encodeURIComponent(tag)}` : location.pathname);
    }
    current = null;
    follow();
  };

  // A direct link to one piece wins over a filter that would hide it.
  const revealTarget = () => {
    const target = location.hash && document.getElementById(location.hash.slice(1));
    if (target && target.hidden) {
      applyFilter("", false);
      target.scrollIntoView();
    }
  };

  filters.hidden = false;
  filters.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (button) applyFilter(button.dataset.filter, true);
  });
  applyFilter(new URLSearchParams(location.search).get("tag") || "", false);
  revealTarget();

  window.addEventListener("hashchange", revealTarget);
  window.addEventListener("scroll", queueFollow, { passive: true });
  window.addEventListener("resize", queueFollow);
})();
