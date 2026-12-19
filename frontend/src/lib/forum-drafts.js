// Session storage survives reloads in this tab without carrying drafts to other accounts.
export function forumDrafts(account) {
  const key = id => "forum-draft:" + JSON.stringify([account, id]);
  function read(id) {
    try { return JSON.parse(sessionStorage.getItem(key(id))) || {}; }
    catch { return {}; }
  }
  function save(id, title, content) {
    try {
      if (!title && !content) sessionStorage.removeItem(key(id));
      else sessionStorage.setItem(key(id), JSON.stringify({ title, content }));
      return title || content ? "已暂存至当前标签页" : "";
    } catch { return "无法暂存，请勿刷新"; }
  }
  return { read, save };
}
