import { NextResponse } from "next/server";

export function middleware(request) {
  // Since the app uses localStorage for authentication (client-side),
  // we cannot check authentication in middleware (server-side).
  // Authentication will be handled client-side in the components.
  
  // Allow all requests to pass through
  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/login", "/superadminModule/:path*", "/Masters/:path*", "/Transaction/:path*", "/Reports/:path*"],
}; 