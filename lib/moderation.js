const { findVisiblePost } = require("./forum-post");

async function allowed(db, email, res) {
  try {
    const { data, error } = await db.from("visitors").select("banned").eq("email", email).maybeSingle();
    // Older installations have no ban flag. Never ignore a connection or permission error.
    if (error?.code === "42703" && /\bbanned\b/i.test(error.message)) return true;
    if (error) throw error;
    if (data && !data.banned) return true;
    res.status(data ? 403 : 401).json({ authenticated: false, message: data ? "账号已被封禁，请联系管理员。" : "请重新登录。" });
  } catch {
    res.status(503).json({ message: "暂时无法确认账号状态。" });
  }
  return false;
}

function registerModeration(app, db, requireAdmin, requireVisitor, disconnect) {
  const route = handler => async (req, res) => {
    res.set("Cache-Control", "private, no-store");
    try {
      await handler(req, res);
    } catch (error) {
      if (error.code === "23505") return res.status(409).json({ message: "你已举报过这篇帖子，请等待审核。" });
      const missing = ["42703","42P01","PGRST204","PGRST205","PGRST202"].includes(error.code);
      const hint = req.adminSession ? "请先执行 data/migration-moderation.sql。" : "举报功能尚未开放。";
      res.status(missing ? 409 : 503).json({ message: missing ? hint : "操作未完成，请刷新后重试。" });
    }
  };
  app.post("/api/forum/posts/:id/report", requireVisitor, route(async (req, res) => {
    const reason = typeof req.body?.reason === "string" && req.body.reason.trim();
    if (!req.visitor || !reason || reason.length > 300) return res.status(400).json({ message: "请用普通账号填写 1 至 300 字的举报理由。" });
    const post = await findVisiblePost(db, req.params.id, null);
    if (!post) return res.status(404).json({ message: "帖子不可见。" });
    if (post.author_email === req.visitor.email) return res.status(400).json({ message: "不能举报自己的帖子。" });
    const { error } = await db.from("forum_reports").insert({ reporter: req.visitor.email, post_id: post.id, reason });
    if (error) throw error;
    res.status(201).json({ message: "已提交举报，等待管理员审核。" });
  }));
  app.get("/api/admin/reports", requireAdmin, route(async (_, res) => {
    const { data, error } = await db.from("forum_reports")
      .select("id,post_id,reason,status,created_at,forum_posts(title,author_username,status)")
      .order("resolved").order("created_at", { ascending: false }).limit(200);
    if (error) throw error;
    res.json(data);
  }));
  app.get("/api/admin/events", requireAdmin, route(async (_, res) => {
    const { data, error } = await db.from("admin_events").select("id,action,target,created_at")
      .order("created_at", { ascending: false }).limit(200);
    if (error) throw error;
    res.json(data);
  }));
  app.patch("/api/admin/reports/:id", requireAdmin, route(async (req, res) => {
    const decision = req.body?.decision;
    if (!["returned", "dismissed"].includes(decision)) return res.status(400).json({ message: "请选择审核结果。" });
    const { data, error } = await db.rpc("review_report", { report_id: req.params.id, decision });
    if (error) throw error;
    if (!data) return res.status(409).json({ message: "举报已处理或帖子已删除，请刷新列表。" });
    res.json({ ok: true });
  }));
  for (const [kind, table, key, flag] of [
    ["visitors", "visitors", "email", "banned"], ["discussions", "forum_posts", "id", "pinned"],
  ]) {
    app.patch("/api/admin/" + kind + "/:id/" + flag, requireAdmin, route(async (req, res) => {
      const value = req.body?.[flag];
      if (typeof value !== "boolean") return res.status(400).json({ message: "无效的状态。" });
      let q = db.from(table).update({ [flag]: value }).eq(key, req.params.id);
      if (flag === "pinned") q = q.eq("status", "published");
      const { data, error } = await q.select(key).maybeSingle();
      if (error) throw error;
      if (!data) return res.status(404).json({ message: "记录不可用，请刷新列表。" });
      if (flag === "banned" && value) disconnect(req.params.id);
      res.json({ ok: true });
    }));
  }
}
module.exports = { allowed, registerModeration };
