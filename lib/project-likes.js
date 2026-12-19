const { createHash } = require("node:crypto");

const BUCKET = "blog-project-likes";
const digest = value => createHash("sha256").update(String(value)).digest("hex");

// A deterministic private object per (project, account) makes repeated writes
// idempotent. No account identifiers or file names are sent to the browser.
function createProjectLikes(storage) {
  let ready;
  async function init() {
    const { data, error } = await storage.listBuckets();
    if (error) throw error;
    const bucket = data.find(b => b.name === BUCKET);
    if (bucket?.public) throw new Error("Likes bucket must be private");
    if (!bucket) {
      const created = await storage.createBucket(BUCKET, { public: false, fileSizeLimit: 1024 });
      if (created.error) throw created.error;
    }
    return storage.from(BUCKET);
  }

  function store() {
    if (!ready) ready = init().catch(error => { ready = null; throw error; });
    return ready;
  }

  async function entries(search) {
    const bucket = await store();
    const files = new Map();
    const limit = 100;
    for (let offset = 0; ; offset += limit) {
      const { data, error } = await bucket.list("", { search, limit, offset, sortBy: { column: "name", order: "asc" } });
      if (error) throw error;
      for (const row of data) if (/^[a-f0-9]{64}-[a-f0-9]{64}$/.test(row.name)) files.set(row.name, row.created_at);
      if (data.length < limit) return [...files];
    }
  }

  async function read(projects, actor, onlyMine = false) {
    if (!projects.length) return [];
    const keys = projects.map(p => digest(p.id));
    const files = await entries(onlyMine ? digest(actor) : keys.length === 1 ? keys[0] : "");
    const counts = new Map();
    const liked = new Map();
    const viewer = actor && digest(actor);
    for (const [name, date] of files) {
      const [key, account] = name.split("-");
      counts.set(key, (counts.get(key) || 0) + 1);
      if (account === viewer) liked.set(key, date);
    }
    if (onlyMine) {
      return projects.filter((p, i) => liked.has(keys[i]))
        .map(p => ({ id: p.id, title: p.title, likedAt: liked.get(digest(p.id)) }))
        .sort((a, b) => Date.parse(b.likedAt) - Date.parse(a.likedAt));
    }
    return projects.map((project, i) => ({
      ...project, likeCount: counts.get(keys[i]) || 0, liked: liked.has(keys[i]),
    }));
  }

  async function set(id, actor, liked) {
    const bucket = await store();
    const path = digest(id) + "-" + digest(actor);
    const { error } = liked
      ? await bucket.upload(path, Buffer.from("1"), { upsert: true, contentType: "text/plain" })
      : await bucket.remove([path]);
    if (error) throw error;
    const [result] = await read([{ id }], actor);
    return { liked: result.liked, likeCount: result.likeCount };
  }

  async function cleanup(value, index) {
    const key = digest(value);
    const files = (await entries(key)).map(([name]) => name).filter(name => name.split("-")[index] === key);
    const bucket = await store();
    for (let i = 0; i < files.length; i += 100) {
      const { error } = await bucket.remove(files.slice(i, i + 100));
      if (error) throw error;
    }
  }

  return { read, set, removeProject: id => cleanup(id, 0), removeAccount: key => cleanup(key, 1) };
}

module.exports = { createProjectLikes };
