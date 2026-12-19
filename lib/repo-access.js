/**
 * 源码浏览的放行规则。公开仓库需登录；私有仓库保留原账号权限，新账号需要会员资格。
 * 未登录时一律要求登录，不把 Token 权限问题告诉匿名访客。
 */

const LOGIN_MESSAGE = "登录后才能浏览仓库源码。";
const TOKEN_MESSAGE = "暂时无法读取这个私有仓库。请给服务器使用的 GitHub Token 授予该仓库的 Contents 读取权限（classic 令牌需要 repo 范围；fine-grained 令牌需要对这个仓库有 Contents: Read）。";
const NO_TOKEN_MESSAGE = "源码浏览尚未配置（缺少 GitHub Token）。";
const UPSTREAM_MESSAGE = "读取仓库失败，请稍后再试。";

function classifyRepoVisibility({ tokenStatus, tokenPrivate, rateLimited, publicBranch, hasToken }) {
  if (tokenStatus === 200) {
    return { state: tokenPrivate ? "private" : "public", auth: true };
  }
  if (rateLimited) return { state: "upstream", auth: true };
  if (publicBranch) return { state: "public", auth: false, branch: publicBranch };
  if (!hasToken) return { state: "no-token", auth: false };
  if (tokenStatus === 404) return { state: "hidden", auth: true };
  if (tokenStatus === 401 || tokenStatus === 403) return { state: "token-denied", auth: true };
  return { state: "upstream", auth: true };
}

// Preserve access for accounts created before open registration was deployed.
const REGISTRATION_ROLLOUT = Date.parse("2026-12-19T16:23:06Z");
function hasPrivateAccess(account, now = Date.now()) {
  return Date.parse(account?.created_at) < REGISTRATION_ROLLOUT ||
    Date.parse(account?.member_until) > now;
}

function repoReadDecision({ visibility, loggedIn, privateAccess = loggedIn }) {
  if (visibility === "public" && loggedIn) return null;
  if (visibility === "private" && loggedIn) {
    return privateAccess ? null : { status: 403, code: "MEMBER_REQUIRED", message: "请开通会员后查看私有源码。" };
  }
  if (!loggedIn) {
    return { status: 401, code: "LOGIN_REQUIRED", message: LOGIN_MESSAGE };
  }
  if (visibility === "no-token") {
    return { status: 503, code: "NO_TOKEN", message: NO_TOKEN_MESSAGE };
  }
  if (visibility === "token-denied" || visibility === "hidden") {
    return { status: 502, code: "REPO_TOKEN", message: TOKEN_MESSAGE };
  }
  return { status: 502, code: "UPSTREAM", message: UPSTREAM_MESSAGE };
}

function shapeRepoFields({ repoUrl, visibility, loggedIn, privateAccess = loggedIn }) {
  const url = String(repoUrl || "").trim();
  if (!url) return { repoUrl: null, repoLocked: false, repoLogin: false };
  if (visibility === "public" && loggedIn) return { repoUrl: url, repoLocked: false, repoLogin: false };
  if (loggedIn && !privateAccess) return { repoUrl: null, repoLocked: true, repoLogin: false };
  if (loggedIn) return { repoUrl: url, repoLocked: false, repoLogin: false };
  return { repoUrl: null, repoLocked: false, repoLogin: true };
}

module.exports = {
  hasPrivateAccess,
  LOGIN_MESSAGE,
  TOKEN_MESSAGE,
  classifyRepoVisibility,
  repoReadDecision,
  shapeRepoFields,
};
