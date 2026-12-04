"use server";

import { cookies } from "next/headers";

export async function renewSession(): Promise<{ expiresAt?: number; error?: string }> {
  const store = await cookies();
  const accessToken = store.get("financeiro_access_token")?.value;
  if (!accessToken) return { error: "Sua sessão expirou. Entre novamente para continuar." };
  try {
    const claims = JSON.parse(Buffer.from(accessToken.split(".")[1], "base64url").toString());
    if (typeof claims.exp !== "number" || !Number.isFinite(claims.exp) || claims.exp * 1000 <= Date.now()) return { error: "Sua sessão expirou. Entre novamente para continuar." };
  } catch { return { error: "Sessão inválida. Entre novamente." }; }
  const refreshToken = store.get("financeiro_refresh_token")?.value;
  if (!refreshToken) return { error: "Entre novamente para habilitar a renovação da sessão." };
  const { API_URL, CLIENT_ID, CLIENT_SECRET } = process.env;
  if (!API_URL || !CLIENT_ID || !CLIENT_SECRET) return { error: "O serviço de autenticação ainda não está configurado." };
  let url: URL;
  try {
    url = new URL(API_URL.trim());
    if (!["http:", "https:"].includes(url.protocol) || url.username || url.password || url.search || url.hash) throw new Error("Invalid URL");
  } catch { return { error: "O endereço do serviço de autenticação está configurado incorretamente." }; }
  let response: Response;
  try {
    const encode = (value: string) => new URLSearchParams({ v: value }).toString().slice(2);
    response = await fetch(`${url.toString().replace(/\/+$/, "")}/oauth2/token`, {
      method: "POST",
      headers: { Authorization: `Basic ${Buffer.from(`${encode(CLIENT_ID)}:${encode(CLIENT_SECRET)}`).toString("base64")}`, "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ grant_type: "refresh_token", refresh_token: refreshToken }),
      cache: "no-store", signal: AbortSignal.timeout(15_000),
    });
  } catch { return { error: "Não foi possível conectar ao serviço de autenticação. Tente novamente." }; }
  let data;
  try { data = await response.json(); }
  catch { return { error: "O serviço de autenticação retornou uma resposta inválida." }; }
  if (!response.ok) {
    if (data?.error === "invalid_grant") {
      store.delete("financeiro_refresh_token");
      return { error: "Não foi possível renovar esta sessão. Entre novamente." };
    }
    return { error: "Não foi possível renovar a sessão. Tente novamente." };
  }
  if (!data || typeof data.access_token !== "string" || !data.access_token || typeof data.refresh_token !== "string" || !data.refresh_token || typeof data.expires_in !== "number" || !Number.isFinite(data.expires_in) || data.expires_in < 1 || typeof data.token_type !== "string" || data.token_type.toLowerCase() !== "bearer") return { error: "O serviço de autenticação retornou uma resposta inválida. Entre novamente." };
  const options = { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax" as const, path: "/" };
  store.set("financeiro_access_token", data.access_token, { ...options, maxAge: Math.floor(data.expires_in) });
  store.set("financeiro_refresh_token", data.refresh_token, options);
  return { expiresAt: Date.now() + Math.floor(data.expires_in) * 1000 };
}
