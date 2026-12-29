import type { NextRequest } from "next/server";
import { KingslandingProxy } from "@/services/kingslandingProxy.server";

const proxy = KingslandingProxy.fromEnv();

type ProxyContext = { params: Promise<{ path: string[] }> };

export async function GET(request: NextRequest, { params }: ProxyContext) {
  return proxy.forward(request, "GET", (await params).path);
}

export async function POST(request: NextRequest, { params }: ProxyContext) {
  return proxy.forward(request, "POST", (await params).path);
}

export async function DELETE(request: NextRequest, { params }: ProxyContext) {
  return proxy.forward(request, "DELETE", (await params).path);
}
