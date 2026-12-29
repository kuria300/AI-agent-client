import "server-only";
import type { NextRequest } from "next/server";

type HttpMethod = "GET" | "POST" | "DELETE";

const BACKEND_TIMEOUT_MS = 300_000;

const FORWARDED_REQUEST_HEADERS = ["content-type", "accept"];

const FORWARDED_RESPONSE_HEADERS = ["content-type"];

export class KingslandingProxy {
  private static readonly allowedRoutes: ReadonlyMap<string, ReadonlySet<HttpMethod>> = new Map([
    ["api/agent/chat", new Set<HttpMethod>(["POST"])],
    ["api/agent/chat/approve", new Set<HttpMethod>(["POST"])],
    ["api/agent/chat-history", new Set<HttpMethod>(["GET"])],
    ["api/agent/history", new Set<HttpMethod>(["DELETE"])],
    ["api/agent/summary", new Set<HttpMethod>(["GET"])],
    ["files/upload", new Set<HttpMethod>(["POST"])],
  ]);

  constructor(
    private readonly backendUrl: string,
    private readonly apiKey: string | undefined,
  ) {}

  static fromEnv(): KingslandingProxy {
    // Standard API key credential value as required by your app security configuration
    return new KingslandingProxy(
      process.env.KINGSLANDING_API_URL ?? "http://localhost:8000",
      process.env.KINGSLANDING_API_KEY,
    );
  }

  async forward(request: NextRequest, method: HttpMethod, pathSegments: string[]): Promise<Response> {
    const path = pathSegments.join("/");

    if (!this.isAllowed(path, method)) {
      return Response.json({ detail: "Not found" }, { status: 404 });
    }

    if (!this.apiKey) {
      console.error("KINGSLANDING_API_KEY is not set in .env.local");
      return Response.json({ detail: "The server is not configured to reach the backend." }, { status: 500 });
    }

    const target = new URL(path, this.backendUrl.endsWith("/") ? this.backendUrl : `${this.backendUrl}/`);
    target.search = request.nextUrl.search;

    try {
      const backendResponse = await fetch(target, {
        method,
        headers: this.buildHeaders(request),
        body: method === "GET" || method === "DELETE" ? undefined : await request.arrayBuffer(),
        signal: AbortSignal.any([request.signal, AbortSignal.timeout(BACKEND_TIMEOUT_MS)]),
        cache: "no-store",
      });

      return new Response(backendResponse.body, {
        status: backendResponse.status,
        headers: this.pickHeaders(backendResponse.headers, FORWARDED_RESPONSE_HEADERS),
      });
    } catch (error: unknown) {
      if (error instanceof DOMException && error.name === "TimeoutError") {
        return Response.json({ detail: "The backend took too long to respond." }, { status: 504 });
      }
      if (request.signal.aborted) {
        return Response.json({ detail: "Request cancelled." }, { status: 499 });
      }
      console.error("KingslandingProxy: backend request failed", error);
      return Response.json({ detail: "The backend is unavailable. Please try again later." }, { status: 502 });
    }
  }

  private isAllowed(path: string, method: HttpMethod): boolean {
    return KingslandingProxy.allowedRoutes.get(path)?.has(method) ?? false;
  }

  // Shared baseline request config containing required global verification authorization headers
  private buildHeaders(request: NextRequest): Headers {
    const headers = this.pickHeaders(request.headers, FORWARDED_REQUEST_HEADERS);
    headers.set("x-api-key", this.apiKey ?? "");
    return headers;
  }

  private pickHeaders(source: Headers, names: string[]): Headers {
    const picked = new Headers();
    for (const name of names) {
      const value = source.get(name);
      if (value) picked.set(name, value);
    }
    return picked;
  }
}
