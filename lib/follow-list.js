const PAGE_SIZE = 12;

async function read(dbQuery) {
  const { data, error, count } = await dbQuery;
  if (error) throw error;
  return { rows: data || [], count };
}

// Derive both sides of the relationship from the authenticated visitor.
// Fetch public profiles and reverse links only for the requested page.
async function followList(db, email, type, page = 1) {
  const { data: viewer, error } = await db.from("visitors").select("username").eq("email", email).maybeSingle();
  if (error) throw error;
  if (!viewer) return null;
  const username = viewer.username;
  const incoming = type === "followers";
  function relations(inbound) {
    if (inbound && !username) return { rows: [], count: 0 };
    const summary = type !== (inbound ? "followers" : "following");
    const field = inbound ? "follower_email" : "following_username";
    const q = db.from("forum_follows").select(field, { count: "exact", head: summary })
      .eq(inbound ? "following_username" : "follower_email", inbound ? username : email);
    return read(summary ? q : q.order("created_at", { ascending: false }).order(field)
      .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1));
  }
  const [followers, following] = await Promise.all([relations(true), relations(false)]);
  const result = { followers: followers.count, following: following.count, page, pageSize: PAGE_SIZE, items: [] };
  const rows = incoming ? followers.rows : following.rows;
  if (!rows.length) return result;
  const ids = rows.map(row => incoming ? row.follower_email : row.following_username);
  const key = incoming ? "email" : "username";
  const profiles = fields => db.from("visitors").select(fields).in(key, ids);
  let people;
  try {
    people = await read(profiles("email,username,avatar_url,bio"));
  } catch (e) {
    if (!["42703", "PGRST204"].includes(e.code)) throw e;
    people = await read(profiles("email,username"));
  }
  const byId = new Map(people.rows.map(person => [person[key], person]));
  const reverseField = incoming ? "following_username" : "follower_email";
  const peers = people.rows.map(person => incoming ? person.username : person.email).filter(Boolean);
  const mutual = new Set();
  if (peers.length && username) {
    const reverse = await read(db.from("forum_follows").select(reverseField)
      .eq(incoming ? "follower_email" : "following_username", incoming ? email : username)
      .in(reverseField, peers));
    for (const row of reverse.rows) mutual.add(row[reverseField]);
  }
  result.items = ids.map(id => {
    const person = byId.get(id);
    if (!person?.username) return { username: null };
    const both = mutual.has(incoming ? person.username : person.email);
    return {
      username: person.username, avatar: person.avatar_url || null, bio: person.bio || "",
      isFollowing: !incoming || both, followsYou: incoming || both,
    };
  });
  return result;
}

module.exports = { followList };
