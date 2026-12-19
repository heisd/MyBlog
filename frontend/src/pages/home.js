export function startPage() {
  const stops = [];
  const docAdd = Document.prototype.addEventListener;
  const docRemove = Document.prototype.removeEventListener;
  const winAdd = Window.prototype.addEventListener;
  const winRemove = Window.prototype.removeEventListener;
  let patched = false;
  try {
    document.addEventListener = function (type, fn, opts) {
      docAdd.call(document, type, fn, opts);
      stops.push(() => docRemove.call(document, type, fn, opts));
    };
    window.addEventListener = function (type, fn, opts) {
      winAdd.call(window, type, fn, opts);
      stops.push(() => winRemove.call(window, type, fn, opts));
    };
    patched = true;
  } catch {
    patched = false;
  }
  try {
    (function () {
      if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      document.addEventListener("click", function (event) {
        const target = event.target.closest(".button, button");
        if (!target) return;
        const rect = target.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const ripple = document.createElement("span");
        ripple.className = "ripple";
        ripple.style.width = ripple.style.height = `${size}px`;
        ripple.style.left = `${event.clientX - rect.left - size / 2}px`;
        ripple.style.top = `${event.clientY - rect.top - size / 2}px`;
        target.appendChild(ripple);
        ripple.addEventListener("animationend", function () { ripple.remove(); });
      });
    })();

    // 钢铁侠模型：鼠标在 hero 区域移动时做 3D 视差倾斜，离开复位（尊重 reduced-motion）。
    (function () {
      if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      var tilt = document.getElementById("im-tilt");
      var hero = document.querySelector(".hero");
      if (!tilt || !hero) return;
      hero.addEventListener("pointermove", function (event) {
        var rect = hero.getBoundingClientRect();
        var px = (event.clientX - rect.left) / rect.width - 0.5;
        var py = (event.clientY - rect.top) / rect.height - 0.5;
        tilt.style.transform = "rotateY(" + (px * 18).toFixed(2) + "deg) rotateX(" + (-py * 12).toFixed(2) + "deg)";
      });
      hero.addEventListener("pointerleave", function () {
        tilt.style.transform = "rotateY(0deg) rotateX(0deg)";
      });
    })();

    // 点击钢铁侠：眼睛闪光 + 弹出一句台词（站点原创、贴合 Heisd.Stark 调性）。
    (function () {
      var stage = document.getElementById("im-stage");
      var figure = document.getElementById("im-figure");
      var quote = document.getElementById("im-quote");
      if (!stage || !figure || !quote) return;
      var takeoffLines = [
        "推进器点火，起飞！",
        "升空 —— 该让引擎说话了。",
        "目标锁定，我们走。",
        "我，就是 Heisd.Stark。"
      ];
      var landingLines = [
        "稳稳落地。",
        "任务完成，关闭推进器。",
        "回到地面，随时待命。"
      ];
      var t = 0, l = 0, hideTimer = null;
      // 点击：在「站立 ↔ 飞行」间切换，同时眼睛闪光并弹出对应台词。
      function speak() {
        var flying = stage.classList.toggle("flying");
        stage.setAttribute("aria-pressed", String(flying));
        figure.classList.remove("flash");
        void figure.offsetWidth; // 重启动画
        figure.classList.add("flash");
        // 一次性起飞 / 落地动作（重启对应动画）
        stage.classList.remove("launch", "landing");
        void figure.offsetWidth;
        stage.classList.add(flying ? "launch" : "landing");
        quote.textContent = flying
          ? takeoffLines[t++ % takeoffLines.length]
          : landingLines[l++ % landingLines.length];
        quote.classList.add("show");
        clearTimeout(hideTimer);
        hideTimer = setTimeout(function () { quote.classList.remove("show"); }, 2800);
      }
      figure.addEventListener("animationend", function (event) {
        if (event.animationName === "im-eye-flash") figure.classList.remove("flash");
        if (event.animationName === "im-launch") stage.classList.remove("launch");
        if (event.animationName === "im-land") stage.classList.remove("landing");
      });
      stage.addEventListener("click", speak);
      stage.addEventListener("keydown", function (event) {
        if (event.key === "Enter" || event.key === " ") { event.preventDefault(); speak(); }
      });
    })();

    // 页头在滚动区域外面，锚点要滚内部容器，避免标题被挡在视口外。
    (function () {
      var scroller = document.querySelector(".page-scroll");
      if (!scroller) return;
      var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      function scrollToId(id) {
        var behavior = reduce ? "auto" : "smooth";
        if (!id || id === "top") {
          scroller.scrollTo({ top: 0, behavior: behavior });
          return;
        }
        var el = document.getElementById(id);
        if (!el) return;
        var top = el.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop - 12;
        scroller.scrollTo({ top: Math.max(0, top), behavior: behavior });
      }
      document.addEventListener("click", function (event) {
        var link = event.target.closest("a[href^='#']");
        if (!link) return;
        var href = link.getAttribute("href");
        if (!href || href.length < 2) return;
        event.preventDefault();
        var id = decodeURIComponent(href.slice(1));
        scrollToId(id);
        history.pushState(null, "", "#" + id);
      });
      var header = document.querySelector(".topbar");
      if (header) {
        header.addEventListener("wheel", function (event) {
          scroller.scrollTop += event.deltaY;
        }, { passive: true });
      }
      if (location.hash.length > 1) scrollToId(decodeURIComponent(location.hash.slice(1)));
    })();

    // 若线上项目 id 与种子不同（同标题），把卡片链到实际详情页。
    (function () {
      var cards = document.querySelectorAll("[data-project-title]");
      if (!cards.length) return;
      var api = (location.hostname === "localhost" || location.hostname === "127.0.0.1")
        ? location.origin
        : "https://myblogbackend-njns.onrender.com";
      const headers = {};
      const viewer = localStorage.getItem("visitorAccessToken");
      const admin = localStorage.getItem("adminToken");
      if (viewer) headers["X-Access-Token"] = viewer;
      if (admin) headers.Authorization = "Bearer " + admin;
      fetch(api + "/api/projects", { headers })
        .then(function (response) { return response.ok ? response.json() : null; })
        .then(function (list) {
          if (!Array.isArray(list)) return;
          cards.forEach(function (card) {
            var title = card.getAttribute("data-project-title");
            var found = list.find(function (item) { return item && item.title === title && item.id; });
            if (found) card.setAttribute("href", "/project/" + encodeURIComponent(found.id));
          });
        })
        .catch(function () {});
    })();
  } finally {
    if (patched) {
      delete document.addEventListener;
      delete window.addEventListener;
    }
  }
  return () => {
    for (const stop of stops) {
      try { stop(); } catch { /* listener already gone */ }
    }
  };
}
