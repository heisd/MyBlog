// Older installations have no status column. Read the actual row like the
// detail endpoint so a missing optional field cannot hide a published post.
async function findVisiblePost(db, id, actor) {
  const { data: post, error } = await db.from("forum_posts").select("*").eq("id", id).maybeSingle();
  if (error) throw error;
  if (!post) return null;
  if (post.status !== "draft") return post;
  const owner = actor?.email && actor.email === post.author_email;
  return actor?.isAdmin || owner ? post : null;
}

module.exports = { findVisiblePost };
