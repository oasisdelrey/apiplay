"use client";

import { useState, useEffect } from "react";
import { ApiRequest, ApiResponse } from "@/lib/types";
import { generateId, replaceEnvVars } from "@/lib/storage";
import ResponseViewer from "./ResponseViewer";
import CodeSnippet from "./CodeSnippet";

type Tab = "headers" | "body" | "auth";

const METHODS = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD", "OPTIONS"];

const METHOD_COLORS: Record<string, string> = {
  GET: "text-green-400 border-green-400/30 bg-green-400/10",
  POST: "text-blue-400 border-blue-400/30 bg-blue-400/10",
  PUT: "text-orange-400 border-orange-400/30 bg-orange-400/10",
  PATCH: "text-orange-400 border-orange-400/30 bg-orange-400/10",
  DELETE: "text-red-400 border-red-400/30 bg-red-400/10",
  HEAD: "text-yellow-400 border-yellow-400/30 bg-yellow-400/10",
  OPTIONS: "text-purple-400 border-purple-400/30 bg-purple-400/10",
};

interface RequestBuilderProps {
  envVars: { key: string; value: string }[];
  onAddToHistory: (req: ApiRequest) => void;
  requestToLoad: ApiRequest | null;
}

export default function RequestBuilder({
  envVars,
  onAddToHistory,
  requestToLoad,
}: RequestBuilderProps) {
  const [method, setMethod] = useState("GET");
  const [url, setUrl] = useState("");
  const [headers, setHeaders] = useState<{ key: string; value: string }[]>([
    { key: "", value: "" },
  ]);
  const [body, setBody] = useState("");
  const [authType, setAuthType] = useState<"none" | "basic" | "bearer">(
    "none"
  );
  const [authValue, setAuthValue] = useState("");
  const [activeTab, setActiveTab] = useState<Tab>("headers");
  const [response, setResponse] = useState<ApiResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [lastRequest, setLastRequest] = useState<ApiRequest | null>(null);

  const hasBody = ["POST", "PUT", "PATCH"].includes(method);

  // Load request from parent (collection/history selection)
  const [loadedId, setLoadedId] = useState<string | null>(null);
  useEffect(() => {
    if (requestToLoad && requestToLoad.id !== loadedId) {
      setMethod(requestToLoad.method);
      setUrl(requestToLoad.url);
      setHeaders(
        requestToLoad.headers.length > 0
          ? requestToLoad.headers
          : [{ key: "", value: "" }]
      );
      setBody(requestToLoad.body);
      setAuthType(requestToLoad.authType);
      setAuthValue(requestToLoad.authValue);
      setResponse(null);
      setLastRequest(null);
      setActiveTab("headers");
      setLoadedId(requestToLoad.id);
    }
  }, [requestToLoad, loadedId]);

  const addHeaderRow = () => {
    setHeaders([...headers, { key: "", value: "" }]);
  };

  const removeHeaderRow = (index: number) => {
    setHeaders(headers.filter((_, i) => i !== index));
  };

  const updateHeader = (
    index: number,
    field: "key" | "value",
    val: string
  ) => {
    const updated = [...headers];
    updated[index] = { ...updated[index], [field]: val };
    setHeaders(updated);
  };

  const handleSubmit = async () => {
    if (!url.trim()) return;

    const resolvedUrl = replaceEnvVars(url, envVars);
    const resolvedHeaders = headers.map((h) => ({
      key: replaceEnvVars(h.key, envVars),
      value: replaceEnvVars(h.value, envVars),
    }));
    const resolvedBody = replaceEnvVars(body, envVars);

    const allHeaders = [...resolvedHeaders];

    if (authType === "bearer" && authValue) {
      allHeaders.push({
        key: "Authorization",
        value: `Bearer ${replaceEnvVars(authValue, envVars)}`,
      });
    }
    if (authType === "basic" && authValue) {
      const encoded = btoa(replaceEnvVars(authValue, envVars));
      allHeaders.push({
        key: "Authorization",
        value: `Basic ${encoded}`,
      });
    }

    const requestObj: ApiRequest = {
      id: generateId(),
      method,
      url,
      headers,
      body,
      authType,
      authValue,
      createdAt: new Date().toISOString(),
    };

    setLoading(true);
    setResponse(null);
    setLastRequest(requestObj);
    onAddToHistory(requestObj);

    try {
      const res = await fetch("/api/proxy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          method,
          url: resolvedUrl,
          headers: allHeaders,
          body: hasBody ? resolvedBody : undefined,
        }),
      });

      const data: ApiResponse = await res.json();
      setResponse(data);
    } catch (err) {
      setResponse({
        status: 0,
        statusText: "Network Error",
        headers: {},
        body: `Failed to send request: ${
          err instanceof Error ? err.message : "Unknown error"
        }`,
        timing: 0,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-full flex-col">
      {/* Method + URL + Send */}
      <div className="flex items-center gap-2 border-b border-slate-700 p-3">
        <select
          value={method}
          onChange={(e) => {
            setMethod(e.target.value);
            if (!["POST", "PUT", "PATCH"].includes(e.target.value)) {
              setBody("");
            }
          }}
          className={`rounded border px-2 py-2 text-xs font-bold font-mono ${
            METHOD_COLORS[method] || "text-slate-300 border-slate-600 bg-slate-800"
          }`}
        >
          {METHODS.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>

        <input
          className="tool-input flex-1"
          placeholder="https://api.example.com/endpoint"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
        />

        <button
          onClick={handleSubmit}
          disabled={loading || !url.trim()}
          className="tool-btn flex items-center gap-2 disabled:opacity-50"
        >
          {loading && (
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-slate-950 border-t-transparent" />
          )}
          {loading ? "Sending..." : "Send"}
        </button>
      </div>

      {/* Tabs: Headers | Body | Auth */}
      <div className="flex items-center border-b border-slate-700">
        {(["headers", "body", "auth"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 text-xs font-medium border-b-2 transition-colors ${
              activeTab === tab
                ? "border-teal-400 text-teal-400"
                : "border-transparent text-slate-500 hover:text-slate-300"
            }`}
          >
            {tab === "headers"
              ? `Headers (${headers.filter((h) => h.key).length})`
              : tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="border-b border-slate-700">
        {activeTab === "headers" && (
          <div className="p-3 space-y-1.5">
            {headers.map((h, i) => (
              <div key={i} className="flex gap-2">
                <input
                  className="tool-input w-40 text-xs"
                  placeholder="Key"
                  value={h.key}
                  onChange={(e) => updateHeader(i, "key", e.target.value)}
                />
                <input
                  className="tool-input flex-1 text-xs"
                  placeholder="Value"
                  value={h.value}
                  onChange={(e) => updateHeader(i, "value", e.target.value)}
                />
                <button
                  onClick={() => removeHeaderRow(i)}
                  className="shrink-0 px-2 text-xs text-red-500 hover:text-red-400"
                >
                  x
                </button>
              </div>
            ))}
            <button
              onClick={addHeaderRow}
              className="text-xs text-teal-400 hover:text-teal-300 mt-1"
            >
              + Add Header
            </button>
          </div>
        )}

        {activeTab === "body" && (
          <div className="p-3">
            {hasBody ? (
              <>
                <textarea
                  className="tool-input font-mono text-xs min-h-[120px] resize-y"
                  placeholder='{"key": "value"}'
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                />
                <p className="mt-1 text-[10px] text-slate-600">
                  Tip: Set Content-Type header to application/json for JSON
                  payloads
                </p>
              </>
            ) : (
              <p className="text-xs text-slate-600">
                Body is not available for {method} requests
              </p>
            )}
          </div>
        )}

        {activeTab === "auth" && (
          <div className="p-3 space-y-3">
            <select
              value={authType}
              onChange={(e) =>
                setAuthType(e.target.value as "none" | "basic" | "bearer")
              }
              className="rounded border border-slate-700 bg-slate-800 px-3 py-2 text-xs text-slate-300"
            >
              <option value="none">No Auth</option>
              <option value="bearer">Bearer Token</option>
              <option value="basic">Basic Auth</option>
            </select>

            {authType === "bearer" && (
              <div>
                <label className="block text-xs text-slate-500 mb-1">
                  Token
                </label>
                <input
                  className="tool-input"
                  placeholder="eyJhbGciOiJIUzI1NiIs..."
                  value={authValue}
                  onChange={(e) => setAuthValue(e.target.value)}
                />
              </div>
            )}

            {authType === "basic" && (
              <div>
                <label className="block text-xs text-slate-500 mb-1">
                  username:password
                </label>
                <input
                  className="tool-input"
                  placeholder="admin:secret123"
                  value={authValue}
                  onChange={(e) => setAuthValue(e.target.value)}
                />
              </div>
            )}
          </div>
        )}
      </div>

      {/* Response */}
      <div className="flex flex-1 flex-col overflow-hidden">
        <ResponseViewer response={response} loading={loading} />
        <CodeSnippet request={lastRequest} />
      </div>
    </div>
  );
}
