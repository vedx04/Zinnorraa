import { createServerClient } from "@supabase/ssr";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import {
  getOwnerEmail,
  getSupabaseAnonKey,
  getSupabaseUrl,
  isSupabaseConfigured,
} from "@/lib/supabase/env";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isApiAdmin =
    pathname === "/api/admin" || pathname.startsWith("/api/admin/");
  const isAdminLogin = pathname === "/admin/login";
  const isAdminPage = pathname === "/admin" || pathname.startsWith("/admin/");

  if (!isApiAdmin && !isAdminPage) {
    return NextResponse.next();
  }

  const ownerEmail = getOwnerEmail();
  if (!isSupabaseConfigured() || !ownerEmail) {
    if (isApiAdmin) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    if (isAdminLogin) {
      return NextResponse.next();
    }
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }

  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  const supabase = createServerClient(getSupabaseUrl(), getSupabaseAnonKey(), {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        for (const { name, value } of cookiesToSet) {
          request.cookies.set(name, value);
        }
        response = NextResponse.next({
          request,
        });
        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, options);
        }
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const isOwner = Boolean(
    user?.email && user.email.toLowerCase() === ownerEmail
  );

  if (isApiAdmin) {
    if (!isOwner) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    return response;
  }

  if (isAdminLogin) {
    if (isOwner) {
      return NextResponse.redirect(new URL("/admin/products", request.url));
    }
    return response;
  }

  if (!user) {
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }

  if (!isOwner) {
    return NextResponse.rewrite(new URL("/__admin_404__", request.url), {
      status: 404,
    });
  }

  return response;
}

export const config = {
  matcher: ["/admin", "/admin/:path*", "/api/admin", "/api/admin/:path*"],
};
