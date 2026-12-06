import { NextRequest, NextResponse } from "next/server";
function equal(a: string, b: string) { let difference = a.length ^ b.length; for (let i=0;i<Math.max(a.length,b.length);i++) difference |= (a.charCodeAt(i)||0) ^ (b.charCodeAt(i)||0); return difference === 0; }
export function middleware(request: NextRequest) {
 if(process.env.JJ_REQUIRE_LOGIN !== "1") return NextResponse.next();
 const username=process.env.JJ_ACCESS_USER, password=process.env.JJ_ACCESS_PASSWORD;
 if(!username || !password || password.length < 16) return new NextResponse("Set a private workspace username and a password of at least 16 characters in your host settings.",{status:503,headers:{"Cache-Control":"no-store"}});
 try {
  const authorization=request.headers.get("authorization");
  if(authorization?.startsWith("Basic ")){const decoded=atob(authorization.slice(6)); const colon=decoded.indexOf(":"); const validUser=equal(decoded.slice(0,colon),username);const validPassword=equal(decoded.slice(colon+1),password); if(colon>=0 && validUser && validPassword) return NextResponse.next();}
 }catch{ /* Malformed Authorization is unauthenticated. */ }
 return new NextResponse("Sign in to your private J&J Equity workspace.",{status:401,headers:{"WWW-Authenticate":'Basic realm="J&J Equity", charset="UTF-8"',"Cache-Control":"no-store"}});
}
export const config={matcher:["/((?!_next/static|_next/image|favicon.ico).*)"]};
