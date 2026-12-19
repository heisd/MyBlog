export const adminKey = "adminToken";
const base = "https://myblogbackend-njns.onrender.com";

export function signOut() {
  localStorage.removeItem(adminKey);
  location.replace("/admin-login");
}

export async function adminApi(path, method = "GET", body) {
  const login = path === "/api/auth/login";
  const headers = {};
  if (!login) {
    const token = localStorage.getItem(adminKey);
    if (!token) {
      signOut();
      throw new Error("请先登录管理后台。");
    }
    headers.Authorization = "Bearer " + token;
  }
  if (body) headers["Content-Type"] = "application/json";
  let response;
  try {
    response = await fetch(base + path, {
      method, headers, body: body ? JSON.stringify(body) : undefined, cache: "no-store",
      signal: AbortSignal.timeout(65000),
    });
  } catch {
    throw new Error("暂时连不上服务器，请检查网络后重试。");
  }
  if (response.status === 401) {
    if (login) throw new Error("管理员用户名或密码不正确。");
    signOut();
    throw new Error("登录已失效，请重新登录。");
  }
  if (response.status === 429) throw new Error("操作过于频繁，请稍后再试。");
  const data = await response.json().catch(() => null);
  if (!response.ok || !data) throw new Error(data?.message || "服务器暂时不可用，请稍后重试。");
  return data;
}

export async function verifyAdmin() {
  const session = await adminApi("/api/auth/verify");
  if (session.authenticated !== true) throw new Error("未能确认管理员身份，请重试。");
  return session;
}
