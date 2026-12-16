import { NextRequest, NextResponse } from "next/server";
import { randomBytes, randomUUID } from "node:crypto";
import { database } from "@/lib/database";
import { gameStateFromRow, getUserForSession, hashPassword, hashSessionToken, verifyPassword } from "@/lib/auth";

export const runtime = "nodejs";

function setSession(response: NextResponse, token: string) {
  response.cookies.set("ww_session", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function GET(request: NextRequest) {
  const user = getUserForSession(request.cookies.get("ww_session")?.value);
  return user ? NextResponse.json({ user: gameStateFromRow(user) }) : NextResponse.json({ user: null });
}

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  if (!body || typeof body.action !== "string") return NextResponse.json({ error: "Invalid request." }, { status: 400 });

  if (body.action === "logout") {
    const token = request.cookies.get("ww_session")?.value;
    if (token) database.prepare("DELETE FROM sessions WHERE token_hash = ?").run(hashSessionToken(token));
    const response = NextResponse.json({ ok: true });
    response.cookies.delete("ww_session");
    return response;
  }

  if (body.action === "change-password") {
    const user = getUserForSession(request.cookies.get("ww_session")?.value);
    if (!user) return NextResponse.json({ error: "Sign in to change your password." }, { status: 401 });
    const currentPassword = typeof body.currentPassword === "string" ? body.currentPassword : "";
    const newPassword = typeof body.newPassword === "string" ? body.newPassword : "";
    if (currentPassword.length < 1 || currentPassword.length > 128 || newPassword.length < 8 || newPassword.length > 128) {
      return NextResponse.json({ error: "Enter your current password and a new password of 8–128 characters." }, { status: 400 });
    }
    if (!verifyPassword(currentPassword, String(user.password_salt), String(user.password_hash))) {
      return NextResponse.json({ error: "Your current password is incorrect." }, { status: 401 });
    }
    const { hash, salt } = hashPassword(newPassword);
    database.prepare("UPDATE users SET password_hash = ?, password_salt = ? WHERE id = ?").run(hash, salt, user.id);
    return NextResponse.json({ ok: true });
  }

  const username = typeof body.username === "string" ? body.username.trim() : "";
  const password = typeof body.password === "string" ? body.password : "";
  if (!/^[\p{L}\p{N}_]{3,18}$/u.test(username) || password.length < 8 || password.length > 128) {
    return NextResponse.json({ error: "Use a 3–18 character name and a password of at least 8 characters." }, { status: 400 });
  }

  let user: Record<string, unknown> | undefined;
  if (body.action === "signup") {
    const { hash, salt } = hashPassword(password);
    try {
      const result = database.prepare("INSERT INTO users (username, password_hash, password_salt, account_uuid) VALUES (?, ?, ?, ?)").run(username, hash, salt, randomUUID());
      user = database.prepare("SELECT * FROM users WHERE id = ?").get(result.lastInsertRowid) as Record<string, unknown>;
    } catch {
      return NextResponse.json({ error: "That username is already taken." }, { status: 409 });
    }
  } else if (body.action === "login") {
    user = database.prepare("SELECT * FROM users WHERE username = ?").get(username) as Record<string, unknown> | undefined;
    if (!user || !verifyPassword(password, String(user.password_salt), String(user.password_hash))) {
      return NextResponse.json({ error: "Username or password is incorrect." }, { status: 401 });
    }
  } else {
    return NextResponse.json({ error: "Unknown action." }, { status: 400 });
  }

  const token = randomBytes(32).toString("hex");
  database.prepare("INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)")
    .run(hashSessionToken(token), user.id, Date.now() + 30 * 24 * 60 * 60 * 1000);
  const response = NextResponse.json({ user: gameStateFromRow(user) });
  setSession(response, token);
  return response;
}