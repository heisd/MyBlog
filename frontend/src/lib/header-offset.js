/** Measure the public header and publish the offset used by hash, TOC, and in-page jumps. */

export function readHeaderOffset() {
  const raw = getComputedStyle(document.documentElement).getPropertyValue("--site-header-h");
  const n = parseFloat(raw);
  if (Number.isFinite(n) && n >= 0) return n;
  const header = document.querySelector("[data-site-header]");
  if (!header || header.getAttribute("data-overlay") === "false") return 0;
  return Math.ceil(header.getBoundingClientRect().height);
}

export function bindHeaderOffset(headerEl, overlay) {
  const apply = () => {
    const bar = headerEl.querySelector(".site-header-bar") || headerEl;
    const menu = headerEl.querySelector(".site-menu");
    const barH = Math.ceil(bar.getBoundingClientRect().height);
    const menuOpen = menu && !menu.hasAttribute("hidden");
    const menuH = menuOpen ? Math.ceil(menu.getBoundingClientRect().height) : 0;
    const total = barH + menuH;
    document.documentElement.style.setProperty("--site-bar-h", `${barH}px`);
    const offset = overlay ? total : 0;
    document.documentElement.style.setProperty("--site-header-h", `${offset}px`);
    document.documentElement.style.scrollPaddingTop = `${offset + (overlay ? 12 : 0)}px`;
    const scroller = document.querySelector(".page-scroll");
    if (scroller) scroller.style.scrollPaddingTop = overlay ? `${offset + 12}px` : "12px";
  };

  const observed = new Set([headerEl]);
  const bar = headerEl.querySelector(".site-header-bar");
  const menu = headerEl.querySelector(".site-menu");
  if (bar) observed.add(bar);
  if (menu) observed.add(menu);
  const ro = new ResizeObserver(apply);
  observed.forEach((el) => ro.observe(el));
  window.addEventListener("resize", apply);
  apply();

  return () => {
    ro.disconnect();
    window.removeEventListener("resize", apply);
  };
}
