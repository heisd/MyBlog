import "../styles/like-button.css";

export function likeButton(item, history = false) {
  const label = history ? "取消点赞" : item.liked ? "已赞" : "点赞";
  const count = item.likesUnavailable ? "—" : Number(item.likeCount) || 0;
  return `<span class="like-control">
    <button type="button" class="like-action" data-item="${encodeURIComponent(item.id)}"
      aria-pressed="${!!item.liked}" title="${item.liked ? "取消点赞" : "点赞"}">
      <svg aria-hidden="true" viewBox="0 0 24 24" width="17" height="17" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round">
        <path d="M12 21 3.8 13A5.9 5.9 0 0 1 12 4.6 5.9 5.9 0 0 1 20.2 13Z"/>
      </svg>
      <span>${label}</span><b${history ? " hidden" : ""}>${count}</b>
    </button>
    <span class="like-feedback" role="status"></span>
  </span>`;
}

export function updateLikeButtons(root, id, data) {
  for (const btn of root.querySelectorAll(".like-action")) {
    if (btn.dataset.item !== id) continue;
    btn.setAttribute("aria-pressed", String(data.liked));
    btn.title = data.liked ? "取消点赞" : "点赞";
    btn.querySelector("span").textContent = data.liked ? "已赞" : "点赞";
    btn.querySelector("b").textContent = data.likeCount;
  }
}

// The archive rebuilds its cards on filter changes; delegate from the list.
export function bindLikes(root, base, headers, type, onChange) {
  const pending = new Set();
  root.addEventListener("click", async event => {
    const control = event.target.closest(".like-control");
    if (!control) return;
    event.stopImmediatePropagation();
    const button = event.target.closest(".like-action");
    if (!button) return;
    const id = button.dataset.item;
    if (pending.has(id)) return;
    const message = control.querySelector(".like-feedback");
    message.replaceChildren();
    const login = () => {
      const link = document.createElement("a");
      link.href = "/welcome";
      link.textContent = "登录后点赞";
      message.replaceChildren(link);
    };
    const auth = headers();
    if (!auth.Authorization && !auth["X-Access-Token"]) return login();
    pending.add(id);
    button.disabled = true;
    try {
      const project = type === "project";
      const res = await fetch(base + (project ? "/api/projects/" : "/api/forum/posts/") + id + "/like", {
        method: project ? "PUT" : "POST",
        headers: { ...auth, "Content-Type": "application/json" },
        body: JSON.stringify({ liked: button.getAttribute("aria-pressed") !== "true" }),
      });
      if (res.status === 401) return login();
      const data = await res.json();
      if (!res.ok) {
        message.textContent = data.code === "MIGRATION_REQUIRED" ? "点赞功能尚未启用。" : data.message || "点赞失败，请稍后再试。";
        return;
      }
      if (typeof data.liked !== "boolean" || !Number.isInteger(data.likeCount)) throw new Error("Invalid response");
      const previous = Number(button.querySelector("b").textContent) || 0;
      updateLikeButtons(root, id, data);
      onChange?.(decodeURIComponent(id), data, previous);
    } catch {
      message.textContent = "网络异常，请刷新确认点赞状态。";
    } finally {
      pending.delete(id);
      button.disabled = false;
    }
  });
}
