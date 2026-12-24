import { getApiBase } from "../lib/api-base.js";
import { projectTarget } from "../lib/project-login.js";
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
    const TOKEN_KEY = "visitorAccessToken";
    // 会员套餐与价格（按需修改）。
    //  months = 月数；price = 展示价格；
    //  wechat / alipay = 该套餐「固定金额收款码」图片路径（放在 public/assets/）。
    //  没放固定金额码时会自动回退到通用码 pay-wechat.png / pay-alipay.png（需对方手动输金额）。
    const PLANS = [
      { months: 1,  price: "¥50",  wechat: "/assets/pay-wechat-50.png",  alipay: "/assets/pay-alipay-50.png" },
      { months: 3,  price: "¥150", wechat: "/assets/pay-wechat-150.png", alipay: "/assets/pay-alipay-150.png" },
      { months: 12, price: "¥600", wechat: "/assets/pay-wechat-600.png", alipay: "/assets/pay-alipay-600.png" },
    ];
    const QR_FALLBACK = { wechat: "/assets/pay-wechat.png", alipay: "/assets/pay-alipay.png" };
    let selectedPlan = PLANS[0];

    const gate = document.getElementById("gate");
    const entered = document.getElementById("entered");
    let destination = projectTarget(new URLSearchParams(location.search).get("next"));
    const projectNotice = document.getElementById("project-notice");
    projectNotice.hidden = !destination;
    document.addEventListener("click", event => {
      const link = event.target.closest('a[href="/projects"]');
      if (!link || gate.hidden || localStorage.getItem("adminToken") || localStorage.getItem(TOKEN_KEY)) return;
      event.preventDefault();
      destination = "/projects";
      projectNotice.hidden = false;
      const menu = document.querySelector('[aria-controls="site-menu"][aria-expanded="true"]');
      if (menu) menu.click();
      projectNotice.scrollIntoView({ block: "center" });
    });
    const loginForm = document.getElementById("login-form");
    const registerForm = document.getElementById("register-form");
    const loginMsg = document.getElementById("login-msg");
    const regMsg = document.getElementById("reg-msg");
    const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let turnstileEnabled = false;
    let loginWidgetId = null;
    let regWidgetId = null;
    let currentFormToken = null;

    function setMsg(el, text, type = "") {
      el.textContent = text;
      el.className = "auth-msg" + (type ? " " + type : "");
    }

    function leaveTo(url) {
      if (reduceMotion) { window.location.href = url; return; }
      document.body.classList.add("leaving");
      setTimeout(() => { window.location.href = url; }, 380);
    }

    async function refreshFormToken() {
      try {
        const res = await fetch(`${API_BASE}/api/access/config`);
        const cfg = await res.json();
        currentFormToken = cfg.formToken || null;
      } catch {}
    }

    function humanPayload(which) {
      const form = which === "login" ? loginForm : registerForm;
      const website = form.querySelector('input[name="website"]').value || "";
      if (turnstileEnabled && window.turnstile) {
        const wid = which === "login" ? loginWidgetId : regWidgetId;
        const token = wid !== null ? window.turnstile.getResponse(wid) : "";
        return { website, turnstileToken: token };
      }
      const token = currentFormToken;
      refreshFormToken();
      return { website, formToken: token };
    }

    function resetTurnstile(which) {
      if (!turnstileEnabled || !window.turnstile) return;
      const wid = which === "login" ? loginWidgetId : regWidgetId;
      if (wid !== null) window.turnstile.reset(wid);
    }

    window.onTurnstileLoad = function () {
      loginWidgetId = window.turnstile.render("#login-cf", { sitekey: window.__siteKey });
      regWidgetId = window.turnstile.render("#reg-cf", { sitekey: window.__siteKey, size: "flexible" });
    };

    async function initHuman() {
      try {
        const cfg = await (await fetch(`${API_BASE}/api/access/config`)).json();
        if (cfg.turnstileSiteKey) {
          turnstileEnabled = true;
          window.__siteKey = cfg.turnstileSiteKey;
          const s = document.createElement("script");
          s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=onTurnstileLoad";
          s.async = true;
          s.defer = true;
          document.head.appendChild(s);
        } else {
          currentFormToken = cfg.formToken || null;
        }
      } catch {}
    }

    // 标签切换
    document.querySelectorAll(".tabs button").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".tabs button").forEach((b) => b.classList.toggle("active", b === btn));
        const isLogin = btn.dataset.tab === "login";
        loginForm.hidden = !isLogin;
        registerForm.hidden = isLogin;
      });
    });

    // 允许注册的邮箱服务商（与后端保持一致）。
    const ALLOWED_EMAIL_DOMAINS = ["gmail.com", "outlook.com", "hotmail.com", "qq.com", "163.com"];
    function emailDomainAllowed(email) {
      const at = email.lastIndexOf("@");
      return at >= 0 && ALLOWED_EMAIL_DOMAINS.includes(email.slice(at + 1).toLowerCase());
    }

    // 用户名规则（与后端保持一致）：2~20 位中文 / 字母 / 数字 / 下划线 / 连字符。
    const USERNAME_RE = /^[一-龥A-Za-z0-9_-]{2,20}$/;

    const sendCode = document.getElementById("send-code");
    const codeInput = document.getElementById("reg-code");
    const emailInput = document.getElementById("reg-email");
    let countdown;
    stops.push(() => clearInterval(countdown));
    emailInput.addEventListener("input", () => {
      codeInput.value = "";
      setMsg(regMsg, "");
    });
    sendCode.addEventListener("click", async () => {
      const email = emailInput.value.trim();
      if (!emailInput.reportValidity()) return;
      if (!emailDomainAllowed(email)) return setMsg(regMsg, "仅支持 Gmail、Outlook、QQ 或 163 邮箱。", "error");
      sendCode.disabled = true;
      setMsg(regMsg, "正在发送验证码…");
      try {
        const res = await fetch(API_BASE + "/api/access/send-code", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, ...humanPayload("register") }),
        });
        const data = await res.json();
        if (!res.ok || !data.sent) {
          setMsg(regMsg, data.message || "发送失败，请重试。", "error");
          sendCode.disabled = false;
          return;
        }
        codeInput.value = "";
        codeInput.focus();
        setMsg(regMsg, "验证码已发送至 " + email + "，10 分钟内有效。", "success");
        const until = Date.now() + 60000;
        sendCode.textContent = "60 秒后重发";
        countdown = setInterval(() => {
          const left = Math.ceil((until - Date.now()) / 1000);
          sendCode.textContent = left > 0 ? left + " 秒后重发" : "重新发送";
          if (left <= 0) {
            clearInterval(countdown);
            sendCode.disabled = false;
          }
        }, 1000);
      } catch {
        sendCode.disabled = false;
        setMsg(regMsg, "验证码发送失败，请稍后重试。", "error");
      } finally {
        resetTurnstile("register");
      }
    });

    registerForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const email = document.getElementById("reg-email").value.trim();
      const username = document.getElementById("reg-username").value.trim();
      const pw = document.getElementById("reg-password").value;
      const pw2 = document.getElementById("reg-password2").value;
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setMsg(regMsg, "请输入有效的邮箱地址。", "error"); return; }
      if (!emailDomainAllowed(email)) { setMsg(regMsg, "仅支持 Gmail / Outlook / QQ / 163 邮箱。", "error"); return; }
      const code = codeInput.value.trim();
      if (!/^\d{6}$/.test(code)) { codeInput.focus(); return setMsg(regMsg, "请输入 6 位邮箱验证码。", "error"); }
      if (!USERNAME_RE.test(username)) { setMsg(regMsg, "用户名需为 2~20 位的中文、字母、数字、下划线或连字符。", "error"); return; }
      if (pw.length < 8) { setMsg(regMsg, "密码至少 8 位。", "error"); return; }
      if (pw !== pw2) { setMsg(regMsg, "两次输入的密码不一致。", "error"); return; }
      const submitBtn = registerForm.querySelector('button[type="submit"]');
      submitBtn.disabled = true;
      setMsg(regMsg, "正在注册…");
      try {
        const res = await fetch(`${API_BASE}/api/access/register`, {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, username, password: pw, code }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) { setMsg(regMsg, data.message || "注册失败。", "error"); regMsg.scrollIntoView({block:"nearest"}); submitBtn.disabled = false; resetTurnstile("register"); return; }
        localStorage.setItem(TOKEN_KEY, data.token);
        setMsg(regMsg, "注册成功，正在进入…", "success");
        leaveTo(destination || "/");
      } catch {
        setMsg(regMsg, "网络异常，请稍后再试。", "error");
        submitBtn.disabled = false;
        resetTurnstile("register");
      }
    });

    // 登录提交
    loginForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const email = document.getElementById("login-email").value.trim();
      const pw = document.getElementById("login-password").value;
      if (!email || !pw) { setMsg(loginMsg, "请输入邮箱和密码。", "error"); return; }
      const submitBtn = loginForm.querySelector('button[type="submit"]');
      submitBtn.disabled = true;
      setMsg(loginMsg, "正在登录…");
      try {
        const res = await fetch(`${API_BASE}/api/access/login`, {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password: pw, ...humanPayload("login") }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) { setMsg(loginMsg, data.message || "登录失败。", "error"); submitBtn.disabled = false; resetTurnstile("login"); return; }
        localStorage.setItem(TOKEN_KEY, data.token);
        setMsg(loginMsg, "登录成功，正在进入…", "success");
        leaveTo(destination || "/");
      } catch {
        setMsg(loginMsg, "网络异常，请稍后再试。", "error");
        submitBtn.disabled = false;
        resetTurnstile("login");
      }
    });

    // 已登录则直接显示「进入项目归档」
    async function checkSession() {
      const token = localStorage.getItem(TOKEN_KEY);
      if (!token) return;
      try {
        const res = await fetch(`${API_BASE}/api/access/verify`, { headers: { "X-Access-Token": token } });
        if (!res.ok) { if (res.status === 401) localStorage.removeItem(TOKEN_KEY); return; }
        const data = await res.json();
        let who = data.username ? `已登录：${data.username}（${data.email}）` : `已登录：${data.email}`;
        if (data.member) {
          const until = data.memberUntil ? new Date(data.memberUntil).toLocaleDateString("zh-CN") : "";
          who += `　·　会员${until ? `（${until} 到期）` : ""}`;
        } else {
          who += "　·　普通用户（开通会员可看私有仓库源码 + AI 助手）";
        }
        document.getElementById("who").textContent = who;
        setupPayPanel(Boolean(data.member));
        gate.hidden = true;
        entered.hidden = false;
      } catch {}
    }

    // 支付面板：渲染套餐 + 收款码可用性检测 + 会员/续费文案
    function setupPayPanel(isMember) {
      const panel = document.getElementById("pay-panel");
      const toggle = document.getElementById("pay-toggle");
      toggle.textContent = isMember ? "⭐ 续费会员" : "⭐ 开通会员";
      panel.hidden = false;

      const plansEl = document.getElementById("plans");
      if (!plansEl.dataset.ready) {
        plansEl.innerHTML = PLANS.map((p, i) =>
          `<div class="plan${i === 0 ? " active" : ""}" data-i="${i}">
             <div class="p-months">${p.months} 个月</div>
             <div class="p-price">${p.price}</div>
           </div>`
        ).join("");
        plansEl.addEventListener("click", (e) => {
          const el = e.target.closest(".plan");
          if (!el) return;
          plansEl.querySelectorAll(".plan").forEach((n) => n.classList.remove("active"));
          el.classList.add("active");
          selectedPlan = PLANS[Number(el.dataset.i)] || PLANS[0];
          updateQRs();
        });
        plansEl.dataset.ready = "1";
        updateQRs();
      }
    }

    // 按所选套餐显示对应的「固定金额收款码」；图片缺失时回退到通用码，再缺失则隐藏。
    function applyQR(imgId, capId, label, primary, fallback) {
      const img = document.getElementById(imgId);
      const fig = img.closest("[data-qr]");
      document.getElementById(capId).textContent = `${label} · ${selectedPlan.price}`;
      fig.hidden = false;
      img.onerror = () => {
        if (img.dataset.fb !== "1" && fallback) {
          img.dataset.fb = "1";
          img.src = fallback;
        } else {
          fig.hidden = true;
          refreshQrEmpty();
        }
      };
      img.dataset.fb = "";
      img.src = primary || fallback || "";
      refreshQrEmpty();
    }
    function refreshQrEmpty() {
      const left = document.querySelectorAll("#qr-row [data-qr]:not([hidden])").length;
      document.getElementById("qr-row").hidden = left === 0;
      document.getElementById("qr-empty").hidden = left !== 0;
    }
    function updateQRs() {
      applyQR("qr-wechat", "cap-wechat", "微信扫码", selectedPlan.wechat, QR_FALLBACK.wechat);
      applyQR("qr-alipay", "cap-alipay", "支付宝扫码", selectedPlan.alipay, QR_FALLBACK.alipay);
    }

    function setPayMsg(text, type = "") {
      const el = document.getElementById("pay-msg");
      el.textContent = text;
      el.className = "pay-msg" + (type ? " " + type : "");
    }

    document.getElementById("pay-toggle").addEventListener("click", () => {
      const body = document.getElementById("pay-body");
      body.hidden = !body.hidden;
    });

    document.getElementById("pay-done").addEventListener("click", async () => {
      const btn = document.getElementById("pay-done");
      const token = localStorage.getItem(TOKEN_KEY);
      if (!token) { setPayMsg("登录状态已失效，请重新登录。", "error"); return; }
      btn.disabled = true;
      setPayMsg("正在通知管理员…", "");
      try {
        const res = await fetch(`${API_BASE}/api/access/payment-notify`, {
          method: "POST",
          headers: { "Content-Type": "application/json", "X-Access-Token": token },
          body: JSON.stringify({
            plan: `${selectedPlan.months} 个月 / ${selectedPlan.price}`,
            note: document.getElementById("pay-remark").value || "",
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.message || "提交失败，请稍后再试。");
        setPayMsg("已通知管理员 ✓ 核对到账后会为你开通，请稍后刷新查看会员状态。", "success");
        document.getElementById("pay-remark").value = "";
      } catch (e) {
        setPayMsg(e.message, "error");
      } finally {
        btn.disabled = false;
      }
    });

    document.getElementById("enter-btn").addEventListener("click", (event) => {
      event.preventDefault();
      leaveTo("/projects");
    });
    document.getElementById("logout-btn").addEventListener("click", () => {
      localStorage.removeItem(TOKEN_KEY);
      entered.hidden = true;
      gate.hidden = false;
    });

    // 点击涟漪
    document.addEventListener("click", function (event) {
      if (reduceMotion) return;
      const target = event.target.closest(".button");
      if (!target) return;
      const rect = target.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      const ripple = document.createElement("span");
      ripple.className = "ripple";
      ripple.style.width = ripple.style.height = `${size}px`;
      ripple.style.left = `${event.clientX - rect.left - size / 2}px`;
      ripple.style.top = `${event.clientY - rect.top - size / 2}px`;
      target.appendChild(ripple);
      ripple.addEventListener("animationend", () => ripple.remove());
    });

    initHuman();
    checkSession();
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
