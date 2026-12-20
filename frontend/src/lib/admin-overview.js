const DAY = 86400000;

export function matchesStatus(kind, row, status, now) {
  if (!status) return true;
  if (kind === "projects") return status === "pinned" ? row.pinned : (row.status || "published") === status;
  if (kind === "discussions") return status === "unanswered" ? row.replyCount === 0 : row.replyCount > 0;
  if (row.pending) return status === "pending";
  const remaining = Date.parse(row.memberUntil) - now;
  const active = row.memberUntil ? remaining > 0 : row.member;
  if (status === "expiring") return remaining > 0 && remaining <= 7 * DAY;
  if (status === "expired") return remaining <= 0;
  return status === "member" ? active : !active;
}

export function renewalDate(until, months, now) {
  return new Date(Math.max(Date.parse(until) || 0, now) + months * 30 * DAY).toISOString();
}
