import { NextRequest, NextResponse } from "next/server";
import { AUTH_COOKIE } from "./lib/auth";

export function middleware(req: NextRequest) {
  const pin = req.cookies.get(AUTH_COOKIE)?.value;
  const expected = process.env.APP_PIN;

  if (expected && pin === expected) {
    return NextResponse.next();
  }

  const loginUrl = new URL("/login", req.url);
  if (req.nextUrl.pathname !== "/login") {
    loginUrl.searchParams.set("next", req.nextUrl.pathname);
  }
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: ["/((?!login|_next/static|_next/image|favicon.ico|icon.svg).*)"],
};
