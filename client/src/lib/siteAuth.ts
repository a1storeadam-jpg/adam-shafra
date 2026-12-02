export async function getSiteSession() {
  const response = await fetch("/api/site/session", { credentials: "include" });
  if (!response.ok) throw new Error("تعذر قراءة حالة الجلسة.");
  return response.json() as Promise<{ authenticated: boolean }>;
}

export async function loginToSite(password: string) {
  const response = await fetch("/api/site/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ password }),
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.message || "تعذر تسجيل الدخول.");
  return body as { authenticated: boolean };
}

export async function logoutFromSite() {
  const response = await fetch("/api/site/logout", { method: "POST", credentials: "include" });
  if (!response.ok) throw new Error("تعذر تسجيل الخروج.");
}
