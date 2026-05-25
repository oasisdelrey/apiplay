import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const start = performance.now();

  try {
    const { method, url, headers, body } = await req.json();

    if (!url || typeof url !== "string") {
      return NextResponse.json(
        { error: "url is required" },
        { status: 400 }
      );
    }

    const fetchHeaders: Record<string, string> = {};
    if (headers && Array.isArray(headers)) {
      for (const h of headers) {
        if (h.key && h.value) {
          fetchHeaders[h.key] = h.value;
        }
      }
    }

    const fetchOptions: RequestInit = {
      method: method || "GET",
      headers: fetchHeaders,
    };

    if (
      body &&
      ["POST", "PUT", "PATCH"].includes((method || "GET").toUpperCase())
    ) {
      fetchOptions.body = body;
    }

    const response = await fetch(url, fetchOptions);
    const end = performance.now();

    const responseBody = await response.text();
    const responseHeaders: Record<string, string> = {};
    response.headers.forEach((value, key) => {
      responseHeaders[key] = value;
    });

    return NextResponse.json({
      status: response.status,
      statusText: response.statusText,
      headers: responseHeaders,
      body: responseBody,
      timing: Math.round(end - start),
    });
  } catch (error: unknown) {
    const end = performance.now();
    const message =
      error instanceof Error ? error.message : "Unknown error occurred";

    return NextResponse.json(
      {
        status: 0,
        statusText: "Error",
        headers: {},
        body: `Request failed: ${message}`,
        timing: Math.round(end - start),
      },
      { status: 200 }
    );
  }
}
