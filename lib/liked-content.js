// Return only public titles. Keep private account keys and draft metadata server-side.
async function likedContent(db, projectLikes, actor, type) {
  const projects = type === "projects";
  const items = [];
  const pageSize = 200;
  for (let offset = 0; ; offset += pageSize) {
    const query = (withStatus) => {
      const status = withStatus ? ",status" : "";
      const source = projects
        ? db.from("projects").select("id,title" + status).order("id")
        : db.from("forum_post_likes")
          .select(`created_at,forum_posts!inner(id,title,author_username${status})`)
          .eq("user_key", actor)
          .order("created_at", { ascending: false }).order("post_id");
      return source.range(offset, offset + pageSize - 1);
    };
    let { data, error } = await query(true);
    // Installations predating the status migration only had published content.
    if (error?.code === "42703" && /\bstatus\b/i.test(error.message)) {
      ({ data, error } = await query(false));
    }
    if (error) throw error;
    for (const row of data) {
      const item = projects ? row : row.forum_posts;
      if (!item || item.status === "draft") continue;
      items.push(projects ? item : {
        id: item.id, title: item.title, author: item.author_username, likedAt: row.created_at,
      });
    }
    if (data.length < pageSize) break;
  }
  return projects ? projectLikes.read(items, actor, true) : items;
}

module.exports = { likedContent };
