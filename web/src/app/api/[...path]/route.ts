import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

function targetOrigin(): string {
  return process.env.HORIZON_API_ORIGIN ?? "http://127.0.0.1:8000";
}

async function proxyRequest(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> }
): Promise<NextResponse> {
  const { path } = await context.params;
  const search = request.nextUrl.search || "";
  const upstreamUrl = `${targetOrigin()}/api/${path.join("/")}${search}`;

  const headers = new Headers();
  const contentType = request.headers.get("content-type");
  if (contentType) headers.set("content-type", contentType);
  const cookie = request.headers.get("cookie");
  if (cookie) headers.set("cookie", cookie);

  const method = request.method.toUpperCase();
  const body = method === "GET" || method === "HEAD" ? undefined : await request.text();

  const upstream = await fetch(upstreamUrl, {
    method,
    headers,
    body,
    redirect: "manual",
  });

  const responseHeaders = new Headers();
  const upstreamCt = upstream.headers.get("content-type");
  if (upstreamCt) responseHeaders.set("content-type", upstreamCt);

  const setCookies = upstream.headers.getSetCookie?.() ?? [];
  for (const sc of setCookies) {
    responseHeaders.append("set-cookie", sc);
  }
  if (setCookies.length === 0) {
    const rawSc = upstream.headers.get("set-cookie");
    if (rawSc) responseHeaders.append("set-cookie", rawSc);
  }

  const text = await upstream.text();
  return new NextResponse(text, {
    status: upstream.status,
    headers: responseHeaders,
  });
}

export async function GET(request: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  return proxyRequest(request, context);
}

export async function POST(request: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  return proxyRequest(request, context);
}

export async function PATCH(request: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  return proxyRequest(request, context);
}

export async function PUT(request: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  return proxyRequest(request, context);
}

export async function DELETE(request: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  return proxyRequest(request, context);
}
