import { getApiBase } from "../lib/api-base.js";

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
    const API_BASE = getApiBase();
    const CONTACT_EMAIL = "2284610019@qq.com";

    const form = document.getElementById("contact-form");
    const statusEl = document.getElementById("status");
    const submitBtn = document.getElementById("submit-btn");

    function escapeHtml(text) {
      return String(text ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#39;");
    }

    function isValidEmail(value) {
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || "").trim());
    }

    function showStatus(type, html) {
      statusEl.className = `status show ${type}`;
      statusEl.innerHTML = html;
    }

    function delay(ms) {
      return new Promise((resolve) => setTimeout(resolve, ms));
    }

    // Render 免费实例闲置后会休眠，下次访问需 30~60s 冷启动，期间请求会失败
    // 或被网关返回 5xx（响应体不是我们的 JSON）。这里带退避重试，并区分
    // 「冷启动」与「应用本身的有效响应」（如留言接口主动返回的 503/502 JSON）。
    const RETRY_DELAYS = [1500, 2500, 4000, 6000, 8000, 10000];
    const COLD_START_STATUSES = new Set([502, 503, 504]);

    async function fetchWithWake(url, options = {}, { retries = 6, onWaking } = {}) {
      let lastError;
      for (let attempt = 0; ; attempt++) {
        try {
          const response = await fetch(url, options);
          const raw = await response.text();
          let data = null;
          try {
            data = raw ? JSON.parse(raw) : null;
          } catch {
            data = null;
          }
          // 5xx 且响应体不是 JSON → 多半是 Render 网关的冷启动错误页，重试。
          const looksColdStart = COLD_START_STATUSES.has(response.status) && data === null;
          if (looksColdStart && attempt < retries) {
            if (onWaking) onWaking(attempt + 1);
            await delay(RETRY_DELAYS[Math.min(attempt, RETRY_DELAYS.length - 1)]);
            continue;
          }
          return { ok: response.ok, status: response.status, data };
        } catch (error) {
          // 网络错误/超时：几乎都是冷启动或网络波动，重试。
          lastError = error;
          if (attempt < retries) {
            if (onWaking) onWaking(attempt + 1);
            await delay(RETRY_DELAYS[Math.min(attempt, RETRY_DELAYS.length - 1)]);
            continue;
          }
          throw lastError;
        }
      }
    }

    function buildMailtoFallback(name, email, message) {
      const subject = encodeURIComponent(`博客留言 - 来自 ${name || "访客"}`);
      const bodyLines = [];
      if (email) bodyLines.push(`我的邮箱：${email}`);
      bodyLines.push("", message || "");
      const body = encodeURIComponent(bodyLines.join("\n"));
      return `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
    }

    form.addEventListener("submit", async (event) => {
      event.preventDefault();

      const name = document.getElementById("name").value.trim();
      const email = document.getElementById("email").value.trim();
      const message = document.getElementById("message").value.trim();

      if (!name || !message) {
        showStatus("error", "请填写你的称呼和留言内容。");
        return;
      }

      if (email && !isValidEmail(email)) {
        showStatus("error", "邮箱格式不正确，请检查后重试。");
        return;
      }

      submitBtn.disabled = true;
      submitBtn.textContent = "发送中...";
      statusEl.className = "status";
      statusEl.innerHTML = "";

      try {
        const result = await fetchWithWake(
          `${API_BASE}/api/contact`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name, email, message }),
          },
          {
            onWaking: (n) =>
              showStatus("info", `服务器正在唤醒，请稍候…（第 ${n} 次重试）`),
          }
        );

        const data = result.data || {};
        if (result.ok) {
          showStatus("success", escapeHtml(data.message || "留言已发送，感谢你的联系！"));
          form.reset();
        } else {
          const fallback = buildMailtoFallback(name, email, message);
          const base = escapeHtml(data.message || "留言发送失败，请稍后重试。");
          showStatus(
            "error",
            `${base} 也可<a href="${fallback}">点此通过邮件发送</a>。`
          );
        }
      } catch (error) {
        const fallback = buildMailtoFallback(name, email, message);
        showStatus(
          "error",
          `网络异常，留言暂时无法发送。也可<a href="${fallback}">点此通过邮件发送</a>。`
        );
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = "发送留言";
      }
    });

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
