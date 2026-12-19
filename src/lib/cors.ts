import { NextResponse } from "next/server";

export const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, x-cms-token",
  "Access-Control-Max-Age": "86400",
};

export function jsonWithCors<T>(data: T, init?: ResponseInit): NextResponse<T> {
  const headers = new Headers(init?.headers);
  for (const [key, value] of Object.entries(CORS_HEADERS)) {
    headers.set(key, value);
  }
  return NextResponse.json(data, { ...init, headers });
}

export function corsPreflightResponse(): NextResponse {
  return new NextResponse(null, {
    status: 204,
    headers: CORS_HEADERS,
  });
}

export function verifyImportToken(req: Request): boolean {
  const expected = process.env.CMS_IMPORT_TOKEN?.trim();
  if (!expected) {
    return true;
  }

  const headerToken = req.headers.get("x-cms-token")?.trim();
  if (headerToken && headerToken === expected) {
    return true;
  }

  const authHeader = req.headers.get("authorization")?.trim();
  if (authHeader && authHeader.toLowerCase().startsWith("bearer ")) {
    const bearer = authHeader.slice(7).trim();
    if (bearer === expected) {
      return true;
    }
  }

  return false;
}
