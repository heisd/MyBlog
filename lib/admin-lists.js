// Ask PostgREST for per-thread totals without downloading replies or author profiles.
async function adminDiscussions(db) {
  function query(withStatus) {
    let q = db.from("forum_posts")
      .select("id,title,author_username,created_at,forum_replies(count)");
    if (withStatus) q = q.neq("status", "draft");
    return q.order("created_at", { ascending: false }).order("id").limit(200);
  }
  let { data, error } = await query(true);
  if (error?.code === "42703" && /\bstatus\b/i.test(error.message)) {
    ({ data, error } = await query(false));
  }
  if (error) throw error;
  return data.map(row => {
    const replyCount = row.forum_replies?.[0]?.count;
    if (!Number.isInteger(replyCount)) throw new Error("Reply count unavailable");
    return { id: row.id, title: row.title, author: row.author_username, createdAt: row.created_at, replyCount };
  });
}

async function adminVisitors(db) {
  // Older databases may lack one or both optional fields.
  const optional = ["username", "member_until"];
  for (;;) {
    const { data, error } = await db.from("visitors")
      .select(["email", "created_at", "password_hash", ...optional].join(","))
      .order("created_at", { ascending: false });
    if (!error) {
      const now = Date.now();
      return data.map(v => ({
        email: v.email, username: v.username || null, createdAt: v.created_at,
        memberUntil: v.member_until || null, member: Date.parse(v.member_until) > now,
        pending: !v.password_hash,
      }));
    }
    const index = optional.findIndex(field => error.message?.includes(field));
    if (index < 0 || !["42703", "PGRST204"].includes(error.code)) throw error;
    optional.splice(index, 1);
  }
}

module.exports = { adminDiscussions, adminVisitors };
