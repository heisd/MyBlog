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
    const VISITOR_KEY = "visitorAccessToken";
    const ADMIN_KEY = "adminToken";
    const SPECIES = {
      st: { label: "ST 系列", rarity: "common", desc: "稳定可靠的单片机精灵，做事一丝不苟。" },
      esp: { label: "ESP 系列", rarity: "common", desc: "自带 WiFi 的联网冲浪手，消息最灵通。" },
      linux: { label: "Linux 系列", rarity: "rare", desc: "开源内核出身的全能伙伴，命令行高手。" },
      arm: { label: "Arm 系列", rarity: "rare", desc: "低功耗高能效的核心，耐力惊人。" },
      sensor: { label: "传感器系列", rarity: "common", desc: "明察秋毫的小眼睛，感知世界的一切。" },
      robotarm: { label: "机械臂系列", rarity: "epic", desc: "灵巧的多关节机械臂，抓取搬运样样精通。" },
    };
    const RARITY = {
      common: { label: "普通", color: "#6b625b" },
      rare: { label: "稀有", color: "#2f6fb0" },
      epic: { label: "史诗", color: "#7a52c7" },
    };
    function rarityChip(r) {
      const m = RARITY[r] || RARITY.common;
      return `<span class="rarity" style="color:${m.color};border-color:${m.color}">${m.label}</span>`;
    }

    function token(k) { return localStorage.getItem(k); }
    function accessHeaders(extra) {
      const h = Object.assign({}, extra || {});
      const v = token(VISITOR_KEY); if (v) h["X-Access-Token"] = v;
      const a = token(ADMIN_KEY); if (a) h["Authorization"] = "Bearer " + a;
      return h;
    }
    function escapeHtml(t) { return String(t ?? "").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;"); }
    function setMsg(el, text, type) { el.textContent = text || ""; el.className = "msg" + (type ? " " + type : ""); }

    // 5 个系列各自的形状（原创几何造型）。
    function petArt(sp) {
      const C = { st: "#2f6fb0", esp: "#1f9e8f", linux: "#33333d", arm: "#7a52c7", sensor: "#cc6a2d", robotarm: "#4d5b66" };
      const c = C[sp] || C.st;
      const eyes = '<circle cx="41" cy="50" r="6" fill="#fff"/><circle cx="59" cy="50" r="6" fill="#fff"/><circle cx="41.5" cy="51" r="2.6" fill="#15161a"/><circle cx="59.5" cy="51" r="2.6" fill="#15161a"/>';
      const smile = '<path d="M43 62 Q50 68 57 62" stroke="#15161a" stroke-width="2.4" fill="none" stroke-linecap="round"/>';
      let inner = "";
      if (sp === "esp") {
        let bot = ""; for (let x = 28; x <= 68; x += 8) bot += '<rect x="' + x + '" y="78" width="5" height="6" rx="1" fill="#caa23f"/>';
        inner = '<g stroke="' + c + '" stroke-width="2.6" fill="none" stroke-linecap="round"><path d="M32 24 Q50 14 68 24"/><path d="M38 28 Q50 21 62 28"/></g><circle cx="50" cy="31" r="2" fill="' + c + '"/>'
          + bot + '<rect x="24" y="32" width="52" height="48" rx="12" fill="' + c + '"/>'
          + '<rect x="57" y="38" width="13" height="15" rx="2" fill="#15161a" opacity="0.16"/>' + eyes + smile;
      } else if (sp === "linux") {
        inner = '<rect x="18" y="26" width="64" height="52" rx="11" fill="' + c + '"/>'
          + '<rect x="18" y="26" width="64" height="14" rx="11" fill="#000" opacity="0.28"/>'
          + '<circle cx="28" cy="33" r="2.3" fill="#ff5f56"/><circle cx="36" cy="33" r="2.3" fill="#ffbd2e"/><circle cx="44" cy="33" r="2.3" fill="#27c93f"/>'
          + '<text x="33" y="64" text-anchor="middle" font-family="ui-monospace,Menlo,Consolas,monospace" font-weight="800" font-size="20" fill="#7CFC9B">&gt;_</text>'
          + '<rect x="60" y="50" width="9" height="15" fill="#7CFC9B" opacity="0.9"/>';
      } else if (sp === "arm") {
        inner = '<polygon points="50,16 82,34 82,66 50,84 18,66 18,34" fill="' + c + '"/>'
          + '<polygon points="50,16 82,34 82,66 50,84 18,66 18,34" fill="none" stroke="#fff" stroke-width="1.5" opacity="0.22"/>'
          + eyes + '<g fill="none" stroke="#fff" stroke-width="2.2" opacity="0.95"><circle cx="50" cy="65" r="7"/><circle cx="50" cy="65" r="2.6"/></g>';
      } else if (sp === "sensor") {
        inner = '<line x1="50" y1="26" x2="50" y2="13" stroke="' + c + '" stroke-width="3"/><circle cx="50" cy="11" r="3.6" fill="' + c + '"/>'
          + '<circle cx="50" cy="57" r="30" fill="' + c + '"/>'
          + '<circle cx="50" cy="57" r="16" fill="#fff"/><circle cx="50" cy="57" r="10" fill="' + c + '"/><circle cx="50" cy="57" r="4" fill="#15161a"/><circle cx="54" cy="52" r="1.8" fill="#fff"/>';
      } else if (sp === "robotarm") {
        inner = '<g stroke="' + c + '" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"><polyline points="50,60 38,44 56,28"/></g>'
          + '<g stroke="' + c + '" stroke-width="4.5" fill="none" stroke-linecap="round"><line x1="56" y1="28" x2="66" y2="20"/><line x1="56" y1="28" x2="68" y2="31"/></g>'
          + '<circle cx="50" cy="60" r="5" fill="#e8b73a"/><circle cx="38" cy="44" r="4.5" fill="#e8b73a"/><circle cx="56" cy="28" r="3.5" fill="#e8b73a"/>'
          + '<rect x="26" y="62" width="48" height="24" rx="7" fill="' + c + '"/>'
          + '<rect x="22" y="84" width="56" height="6" rx="3" fill="#3a454e"/>'
          + '<circle cx="44" cy="73" r="5.5" fill="#fff"/><circle cx="56" cy="73" r="5.5" fill="#fff"/><circle cx="44.5" cy="74" r="2.4" fill="#15161a"/><circle cx="56.5" cy="74" r="2.4" fill="#15161a"/>'
          + '<path d="M45 81 Q50 86 55 81" stroke="#15161a" stroke-width="2.2" fill="none" stroke-linecap="round"/>';
      } else { // st
        let legs = ""; [34, 50, 66].forEach((y) => { legs += '<rect x="12" y="' + y + '" width="9" height="6" rx="1.5" fill="#caa23f"/><rect x="79" y="' + y + '" width="9" height="6" rx="1.5" fill="#caa23f"/>'; });
        inner = legs + '<rect x="22" y="22" width="56" height="56" rx="13" fill="' + c + '"/>'
          + '<path d="M44 22 a6 6 0 0 0 12 0" fill="#15161a" opacity="0.22"/>'
          + '<text x="50" y="40" text-anchor="middle" font-family="Georgia,serif" font-weight="800" font-size="12" fill="#fff">ST</text>'
          + eyes + smile;
      }
      return '<svg viewBox="0 0 100 100" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">' + inner + "</svg>";
    }

    const RETRY = [1500,2500,4000,6000,8000,10000];
    const COLD = new Set([502,503,504]);
    const delay = (ms) => new Promise((r) => setTimeout(r, ms));
    async function api(path, options = {}, { retries = 6, onWaking } = {}) {
      let last;
      for (let a = 0; ; a++) {
        try {
          const res = await fetch(API_BASE + path, options);
          const raw = await res.text(); let data = null;
          try { data = raw ? JSON.parse(raw) : null; } catch { data = null; }
          if (COLD.has(res.status) && data === null && a < retries) { if (onWaking) onWaking(a+1); await delay(RETRY[Math.min(a,RETRY.length-1)]); continue; }
          return { ok: res.ok, status: res.status, data };
        } catch (e) { last = e; if (a < retries) { if (onWaking) onWaking(a+1); await delay(RETRY[Math.min(a,RETRY.length-1)]); continue; } throw last; }
      }
    }
    async function loggedIn() {
      const v = token(VISITOR_KEY), a = token(ADMIN_KEY);
      try {
        if (v) { const r = await api("/api/access/verify", { headers: accessHeaders() }); if (r.ok && r.data && r.data.authenticated) return "visitor"; localStorage.removeItem(VISITOR_KEY); }
        if (a) { const r = await api("/api/auth/verify", { headers: accessHeaders() }); if (r.ok && r.data && r.data.authenticated) return "admin"; localStorage.removeItem(ADMIN_KEY); }
      } catch {}
      return null;
    }

    function petCardHtml(p) {
      const meta = SPECIES[p.species] || SPECIES.st;
      const pct = Math.min(100, Math.round((p.exp / (p.need || 1)) * 100));
      const mood = (typeof p.mood === "number") ? p.mood : 80;
      const artMood = mood < 25 ? " sad" : (mood >= 70 ? " happy" : "");
      const cry = mood < 25 ? " crying" : "";
      const love = mood >= 85 ? " loving" : "";
      return `
        <article class="pet-card" data-id="${escapeHtml(p.id)}" data-species="${escapeHtml(p.species)}">
          <div class="pet-stage${cry}${love}">
            <div class="pet-bubble" data-bubble hidden></div>
            <span class="tear tear1"></span><span class="tear tear2"></span>
            <span class="heart heart1">❤</span><span class="heart heart2">❤</span>
            <div class="pet-art${artMood}" data-act="pet" title="摸摸它">${petArt(p.species)}</div>
          </div>
          <div class="pet-name">${escapeHtml(p.name)}</div>
          <div class="pet-sp">${escapeHtml(meta.label)} ${rarityChip(p.rarity || meta.rarity)}</div>
          <div class="pet-lv" data-lv>Lv.${p.level} · ${p.exp}/${p.need} EXP</div>
          <div class="exp-bar"><div class="exp-fill" data-exp style="width:${pct}%"></div></div>
          <div class="pet-mood" data-mood>${moodHtml(p.mood)}</div>
          <div class="pet-actions">
            <button type="button" class="button button-secondary" data-act="feed">🍚 喂食</button>
            <button type="button" class="button button-secondary" data-act="play">🎾 玩耍</button>
            <button type="button" class="button button-primary" data-act="train">🏋 训练</button>
            <button type="button" class="button button-secondary" data-act="pet">🤚 抚摸</button>
          </div>
          <div class="pet-foot">
            <button type="button" class="button button-ghost" data-act="rename">改名</button>
            <button type="button" class="button button-ghost button-danger" data-act="release">放生</button>
          </div>
          <div class="msg" data-msg style="min-height:auto;margin-top:6px;"></div>
        </article>`;
    }

    let pets = [];
    function renderPets() {
      const wrap = document.getElementById("pets");
      wrap.innerHTML = pets.length ? pets.map(petCardHtml).join("") : `<div class="empty">还没有宠物，点上方「🎲 随机领养」领一只吧。</div>`;
      document.getElementById("adopt-btn").disabled = pets.length >= 6;
    }
    function renderDex() {
      document.getElementById("dex").innerHTML = Object.keys(SPECIES).map((k) =>
        `<div class="dex-card"><div class="dex-art">${petArt(k)}</div><div class="t">${escapeHtml(SPECIES[k].label)} ${rarityChip(SPECIES[k].rarity)}</div><div class="d">${escapeHtml(SPECIES[k].desc)}</div></div>`
      ).join("");
    }

    async function loadPets() {
      const wrap = document.getElementById("pets");
      wrap.innerHTML = `<div class="loading">加载中…</div>`;
      try {
        const r = await api("/api/pets", { headers: accessHeaders() }, { onWaking: (n) => { wrap.innerHTML = `<div class="loading">服务器正在唤醒，请稍候…（第 ${n} 次）</div>`; } });
        if (r.status === 401) { window.location.href = "/welcome"; return; }
        if (!r.ok) throw new Error((r.data && r.data.message) || "加载失败。");
        if (r.data && r.data.needsMigration) { wrap.innerHTML = `<div class="error">宠物功能尚未初始化，请联系管理员执行 pets 迁移。</div>`; return; }
        pets = (r.data && r.data.pets) || [];
        renderPets();
        updateCheckin(!!(r.data && r.data.checkinDone));
      } catch (e) { wrap.innerHTML = `<div class="error">${escapeHtml(e.message)}</div>`; }
    }

    function updateCheckin(done) {
      const btn = document.getElementById("checkin-btn");
      btn.disabled = done;
      btn.textContent = done ? "✅ 今日已签到" : "📅 每日签到";
    }
    async function checkin() {
      const btn = document.getElementById("checkin-btn");
      const msg = document.getElementById("checkin-msg");
      btn.disabled = true; setMsg(msg, "签到中…");
      try {
        const r = await api("/api/pets/checkin", { method: "POST", headers: accessHeaders({ "Content-Type": "application/json" }) });
        if (r.status === 401) { window.location.href = "/welcome"; return; }
        if (r.status === 409) { setMsg(msg, (r.data && r.data.message) || "今天已签到。", ""); updateCheckin(true); return; }
        if (!r.ok) { setMsg(msg, (r.data && r.data.message) || "签到失败。", "error"); btn.disabled = false; return; }
        const n = (r.data.pets || []).length;
        setMsg(msg, n ? `签到成功！为 ${n} 只宠物各 +${r.data.reward} 经验 🎉` : `签到成功！先去领养一只宠物吧。`, "success");
        updateCheckin(true);
        await loadPets();
      } catch { setMsg(msg, "网络异常，请稍后再试。", "error"); btn.disabled = false; }
    }

    async function adopt() {
      const nameEl = document.getElementById("adopt-name");
      const msg = document.getElementById("adopt-msg");
      const btn = document.getElementById("adopt-btn");
      const name = nameEl.value.trim();
      if (!name) { setMsg(msg, "请先给宠物起个名字。", "error"); return; }
      btn.disabled = true; setMsg(msg, "正在抽取系列…");
      try {
        const r = await api("/api/pets", { method: "POST", headers: accessHeaders({ "Content-Type": "application/json" }), body: JSON.stringify({ name }) });
        if (r.status === 401) { window.location.href = "/welcome"; return; }
        if (!r.ok) { setMsg(msg, (r.data && r.data.message) || "领养失败。", "error"); btn.disabled = false; return; }
        const meta = SPECIES[r.data.species] || SPECIES.st;
        const rm = RARITY[r.data.rarity] || RARITY.common;
        const spark = r.data.rarity === "epic" ? "✨ 史诗 ✨ " : (r.data.rarity === "rare" ? "✨ 稀有 " : "");
        setMsg(msg, `🎉 ${spark}恭喜！你领养到了【${rm.label}】「${meta.label}」的 ${r.data.name}！`, "success");
        nameEl.value = "";
        await loadPets();
      } catch { setMsg(msg, "网络异常，请稍后再试。", "error"); btn.disabled = false; }
    }

    // 宠物台词（原创短句）。
    const LINES = {
      feed: ["好吃！谢谢你～", "能量补满啦！", "嗯…还想再来一口。", "充电完成 ⚡"],
      play: ["再来一局！", "玩得好开心～", "你最好玩了！", "接住啦！"],
      train: ["我又变强了！", "感觉充满力量！", "训练使我进步！", "再练一组！"],
      pet: ["好舒服～", "最喜欢你了！", "蹭蹭～", "嘿嘿……", "再摸一下嘛。"],
      levelup: ["升级啦！🎉", "我进化了一点点！", "等级 +1，谢谢你！"],
    };
    const SPECIES_LINES = {
      st: ["时钟同步中…滴答。", "稳如老 MCU。"],
      esp: ["WiFi 已连接 ✅", "正在云端冲浪～"],
      linux: ["$ sudo 抱抱", "一切皆文件。"],
      arm: ["低功耗待命中。", "核心运转良好。"],
      sensor: ["我看到你啦！👀", "环境数据正常。"],
      robotarm: ["抓取成功！", "关节已校准。"],
    };
    const LOW_MOOD_LINES = ["好久没人陪我了…", "终于等到你～", "呜…刚才有点孤单。", "你再不来我就要长草了。"];
    function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
    function lineFor(act, species, leveledUp, mood) {
      if (leveledUp) return pick(LINES.levelup);
      if (typeof mood === "number" && mood < 30) return pick(LOW_MOOD_LINES);
      if (act === "pet") { const pool = LINES.pet.concat(SPECIES_LINES[species] || []); return pick(pool); }
      return pick(LINES[act] || LINES.pet);
    }
    function moodFace(m) { return m >= 80 ? "😄" : m >= 50 ? "🙂" : m >= 25 ? "😕" : "😢"; }
    function moodHtml(m) { m = (typeof m === "number") ? m : 80; return `${moodFace(m)} 心情 ${m}`; }
    const FEED_COOLDOWN_MS = 30 * 60 * 1000;
    function feedReady(p) { return p && (!p.lastFedAt || (Date.now() - new Date(p.lastFedAt).getTime() >= FEED_COOLDOWN_MS)); }
    const GROWL_LINES = ["咕…咕～(肚子在叫)", "咕噜咕噜…好饿", "咕～该喂我啦！"];
    function oneShot(card, cls, ms) {
      const art = card.querySelector(".pet-art"); if (!art) return;
      art.classList.remove(cls); void art.offsetWidth; art.classList.add(cls);
      setTimeout(() => art.classList.remove(cls), ms);
    }
    function bounce(card) { oneShot(card, "bounce", 560); }
    function growl(card) { oneShot(card, "shake", 520); showBubble(card, pick(GROWL_LINES)); playGrowl(); }
    // 心情决定待机表情：低头哭 / 开心笑 / 普通。
    function applyMoodState(card, mood) {
      const art = card.querySelector(".pet-art"); const stage = card.querySelector(".pet-stage");
      if (!art || !stage) return;
      art.classList.remove("sad", "happy"); stage.classList.remove("crying", "loving");
      if (mood < 25) { art.classList.add("sad"); stage.classList.add("crying"); }
      else if (mood >= 70) { art.classList.add("happy"); if (mood >= 85) stage.classList.add("loving"); }
    }
    // 「咕咕叫」音效（WebAudio 合成的低频短鸣，无需音频文件）。
    let _ac;
    function playGrowl() {
      try {
        _ac = _ac || new (window.AudioContext || window.webkitAudioContext)();
        const ac = _ac, t = ac.currentTime;
        const o = ac.createOscillator(), g = ac.createGain();
        o.type = "sawtooth";
        o.frequency.setValueAtTime(72, t); o.frequency.linearRampToValueAtTime(44, t + 0.28);
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.07, t + 0.05); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.36);
        o.connect(g).connect(ac.destination); o.start(t); o.stop(t + 0.38);
      } catch {}
    }
    function showBubble(card, text) {
      const b = card.querySelector("[data-bubble]"); if (!b) return;
      b.textContent = text; b.hidden = false;
      requestAnimationFrame(() => b.classList.add("show"));
      clearTimeout(b._t); b._t = setTimeout(() => { b.classList.remove("show"); setTimeout(() => { b.hidden = true; }, 250); }, 2500);
    }
    function updateCardStats(card, p) {
      const lv = card.querySelector("[data-lv]"); if (lv) lv.textContent = `Lv.${p.level} · ${p.exp}/${p.need} EXP`;
      const ex = card.querySelector("[data-exp]"); if (ex) ex.style.width = Math.min(100, Math.round((p.exp / (p.need || 1)) * 100)) + "%";
      const md = card.querySelector("[data-mood]"); if (md && typeof p.mood === "number") md.innerHTML = moodHtml(p.mood);
    }

    let acting = false;
    async function petAction(card, id, act) {
      const m = card.querySelector("[data-msg]");
      if (act === "rename") {
        const name = prompt("给宠物改个名字：");
        if (name == null) return;
        const r = await api("/api/pets/" + encodeURIComponent(id), { method: "PATCH", headers: accessHeaders({ "Content-Type": "application/json" }), body: JSON.stringify({ name: name.trim() }) });
        if (!r.ok) { setMsg(m, (r.data && r.data.message) || "改名失败。", "error"); return; }
        await loadPets(); return;
      }
      if (act === "release") {
        if (!confirm("确定放生这只宠物吗？此操作不可恢复。")) return;
        const r = await api("/api/pets/" + encodeURIComponent(id), { method: "DELETE", headers: accessHeaders() });
        if (!r.ok) { setMsg(m, (r.data && r.data.message) || "操作失败。", "error"); return; }
        await loadPets(); return;
      }
      // 互动：feed / play / train / pet —— 原地更新 + 动作 + 台词
      if (acting) return;
      acting = true;
      const prev = pets.find((x) => x.id === id);
      const prevMood = prev && typeof prev.mood === "number" ? prev.mood : null;
      try {
        const r = await api("/api/pets/" + encodeURIComponent(id) + "/action", { method: "POST", headers: accessHeaders({ "Content-Type": "application/json" }), body: JSON.stringify({ action: act }) });
        if (r.status === 401) { window.location.href = "/welcome"; return; }
        if (!r.ok) { setMsg(m, (r.data && r.data.message) || "操作失败。", "error"); return; }
        const hungry = act === "pet" && feedReady(prev);
        const idx = pets.findIndex((x) => x.id === id);
        if (idx >= 0) pets[idx] = r.data.pet;
        updateCardStats(card, r.data.pet);
        if (hungry) {
          growl(card); // 肚子饿了被点 → 咕咕叫
        } else {
          bounce(card);
          showBubble(card, lineFor(act, r.data.pet.species, r.data.leveledUp, prevMood));
        }
        applyMoodState(card, r.data.pet.mood);
        setMsg(m, r.data.leveledUp ? `+${r.data.gained} EXP · 升级啦！🎉` : `+${r.data.gained} EXP`, "success");
      } catch {
        setMsg(m, "网络异常，请稍后再试。", "error");
      } finally { acting = false; }
    }

    document.getElementById("adopt-btn").addEventListener("click", adopt);
    document.getElementById("checkin-btn").addEventListener("click", checkin);
    document.getElementById("adopt-name").addEventListener("keydown", (e) => { if (e.key === "Enter") adopt(); });
    document.getElementById("pets").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-act]"); if (!btn) return;
      const card = e.target.closest(".pet-card"); if (!card) return;
      petAction(card, card.dataset.id, btn.getAttribute("data-act"));
    });

    (async function init() {
      const who = await loggedIn();
      document.getElementById("checking").hidden = true;
      if (!who) { document.getElementById("auth-gate").hidden = false; return; }
      document.getElementById("pets-main").hidden = false;
      renderDex();
      if (who === "admin") {
        document.getElementById("pets").innerHTML = `<div class="empty">宠物为普通账号功能，管理员暂不参与领养。</div>`;
        document.getElementById("adopt-btn").disabled = true;
        document.getElementById("checkin-btn").disabled = true;
        return;
      }
      await loadPets();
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
