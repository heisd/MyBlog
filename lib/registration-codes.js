const { randomInt, timingSafeEqual } = require("node:crypto");

// Single server process, like the existing one-use form tokens.
function registrationCodes(now = Date.now) {
  const entries = new Map();
  function prune() {
    for (const [email, entry] of entries) if (entry.expires <= now()) entries.delete(email);
  }
  async function send(email, deliver) {
    const previous = entries.get(email);
    if (previous && previous.retryAt > now()) return false;
    const code = String(randomInt(1000000)).padStart(6, "0");
    const entry = { retryAt: now() + 60000, expires: now() + 600000, attempts: 5 };
    entries.set(email, entry);
    try {
      await deliver(code);
      entry.code = code;
      return true;
    } catch (error) {
      if (entries.get(email) === entry) entries.delete(email);
      throw error;
    }
  }
  function consume(email, code) {
    const entry = entries.get(email);
    if (!entry?.code || entry.expires <= now() || entry.attempts <= 0) return false;
    entry.attempts--;
    if (typeof code !== "string" || !/^\d{6}$/.test(code) ||
        !timingSafeEqual(Buffer.from(code), Buffer.from(entry.code))) return false;
    delete entry.code;
    return true;
  }
  return { send, consume, prune };
}

module.exports = { registrationCodes };
