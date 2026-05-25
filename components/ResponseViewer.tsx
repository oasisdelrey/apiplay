"use client";

import { useState } from "react";
import { ApiResponse } from "@/lib/types";

interface ResponseViewerProps {
  response: ApiResponse | null;
  loading: boolean;
}

function getStatusColor(status: number): string {
  if (status >= 200 && status < 300) return "bg-green-600";
  if (status >= 300 && status < 400) return "bg-yellow-600";
  if (status >= 400 && status < 500) return "bg-orange-600";
  if (status >= 500) return "bg-red-600";
  return "bg-slate-600";
}

function formatBody(body: string): string {
  try {
    const parsed = JSON.parse(body);
    return JSON.stringify(parsed, null, 2);
  } catch {
    return body;
  }
}

function isHTML(body: string): boolean {
  const trimmed = body.trim().toLowerCase();
  return trimmed.startsWith("<!") || trimmed.startsWith("<html");
}

function isImageType(headers: Record<string, string>): boolean {
  const ct = (headers["content-type"] || "").toLowerCase();
  return ct.startsWith("image/");
}

export default function ResponseViewer({
  response,
  loading,
}: ResponseViewerProps) {
  const [bodyView, setBodyView] = useState<"pretty" | "raw" | "preview">(
    "pretty"
  );
  const [showHeaders, setShowHeaders] = useState(true);
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!response) return;
    try {
      await navigator.clipboard.writeText(response.body);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback
    }
  };

  if (!response && !loading) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <p className="text-sm text-slate-600">
          Send a request to see the response
        </p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <div className="flex items-center gap-3">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-teal-400 border-t-transparent" />
          <p className="text-sm text-slate-400">Sending request...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      {/* Status bar */}
      {response && (
        <div className="flex items-center gap-3 border-b border-slate-700 px-4 py-2">
          <span
            className={`rounded px-2 py-0.5 text-xs font-bold text-white ${getStatusColor(
              response.status
            )}`}
          >
            {response.status} {response.statusText}
          </span>
          <span className="text-xs text-slate-500">
            {response.timing}ms
          </span>
          <div className="flex-1" />
          <button
            onClick={handleCopy}
            className="tool-btn-ghost text-xs py-1"
          >
            {copied ? "Copied!" : "Copy Response"}
          </button>
        </div>
      )}

      {/* Headers */}
      {response && (
        <div className="border-b border-slate-700">
          <button
            onClick={() => setShowHeaders(!showHeaders)}
            className="flex w-full items-center gap-1 px-4 py-1.5 text-xs text-slate-500 hover:text-slate-300"
          >
            <span>{showHeaders ? "v" : ">"}</span>
            Response Headers ({Object.keys(response.headers).length})
          </button>
          {showHeaders && (
            <div className="max-h-32 overflow-y-auto px-4 pb-2">
              {Object.entries(response.headers).map(([key, value]) => (
                <div
                  key={key}
                  className="flex gap-2 text-xs text-slate-400 py-0.5"
                >
                  <span className="shrink-0 font-medium text-slate-500">
                    {key}:
                  </span>
                  <span className="break-all">{value}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Body tabs */}
      <div className="flex items-center gap-1 border-b border-slate-700 px-4">
        {(["pretty", "raw", "preview"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setBodyView(tab)}
            className={`px-3 py-1.5 text-xs border-b-2 transition-colors ${
              bodyView === tab
                ? "border-teal-400 text-teal-400"
                : "border-transparent text-slate-500 hover:text-slate-300"
            }`}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {/* Body content */}
      <div className="flex-1 overflow-auto p-4">
        {response && bodyView === "raw" && (
          <pre className="whitespace-pre-wrap break-all font-mono text-xs text-slate-300">
            {response.body || "(empty)"}
          </pre>
        )}

        {response && bodyView === "pretty" && (
          <pre className="whitespace-pre-wrap break-all font-mono text-xs text-slate-300">
            {formatBody(response.body) || "(empty)"}
          </pre>
        )}

        {response && bodyView === "preview" && (
          <div className="h-full">
            {isHTML(response.body) ? (
              <iframe
                srcDoc={response.body}
                className="h-full w-full rounded border border-slate-700 bg-white"
                title="HTML Preview"
                sandbox="allow-same-origin"
              />
            ) : isImageType(response.headers) ? (
              <img
                src={`data:${response.headers["content-type"]};base64,${btoa(
                  response.body
                )}`}
                alt="Response preview"
                className="max-w-full rounded"
              />
            ) : (
              <pre className="whitespace-pre-wrap break-all font-mono text-xs text-slate-300">
                {formatBody(response.body) || "(empty)"}
              </pre>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
