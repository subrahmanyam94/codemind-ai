import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const PUBLIC_PATHS = [
  "/login",
  "/signup",
  "/forgot-password",
  "/reset-password",
  "/auth",
];

function isPublicPath(pathname: string) {
  return PUBLIC_PATHS.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );
}

function redirectWithSession(requestUrl: URL, response: NextResponse) {
  const redirect = NextResponse.redirect(requestUrl);
  response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
  for (const name of ["Cache-Control", "Expires", "Pragma"]) {
    const value = response.headers.get(name);
    if (value) redirect.headers.set(name, value);
  }
  return redirect;
}

export async function updateSession(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  const pathname = request.nextUrl.pathname;

  if (!url || !key) {
    if (isPublicPath(pathname)) return NextResponse.next({ request });
    const signIn = request.nextUrl.clone();
    signIn.pathname = "/login";
    signIn.searchParams.set("setup", "required");
    return NextResponse.redirect(signIn);
  }

  let response = NextResponse.next({ request });
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => {
          response.cookies.set(name, value, options);
        });
        Object.entries(headers).forEach(([name, value]) => {
          response.headers.set(name, value);
        });
      },
    },
  });

  // getClaims validates the JWT against Supabase's published signing keys.
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  const authenticated = Boolean(claims?.sub);

  if (!authenticated && !isPublicPath(pathname)) {
    const signIn = request.nextUrl.clone();
    signIn.pathname = "/login";
    signIn.searchParams.set("next", pathname + request.nextUrl.search);
    return redirectWithSession(signIn, response);
  }

  if (authenticated && (pathname === "/login" || pathname === "/signup")) {
    const destination = request.nextUrl.clone();
    const requested = request.nextUrl.searchParams.get("next");
    destination.pathname =
      requested && requested.startsWith("/") && !requested.startsWith("//")
        ? requested
        : "/";
    destination.search = "";
    return redirectWithSession(destination, response);
  }

  return response;
}
