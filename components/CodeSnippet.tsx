"use client";

import { useState } from "react";
import { ApiRequest } from "@/lib/types";

type Lang = "curl" | "fetch" | "python" | "go";

interface CodeSnippetProps {
  request: ApiRequest | null;
}

function generateCurl(req: ApiRequest): string {
  const lines: string[] = [];
  lines.push(`curl -X ${req.method} "${req.url}"`);
  for (const h of req.headers) {
    if (h.key && h.value) lines.push(`  -H "${h.key}: ${h.value}"`);
  }
  if (req.authType === "bearer" && req.authValue) {
    lines.push(`  -H "Authorization: Bearer ${req.authValue}"`);
  }
  if (req.authType === "basic" && req.authValue) {
    lines.push(`  -u "${req.authValue}"`);
  }
  if (req.body && ["POST", "PUT", "PATCH"].includes(req.method)) {
    lines.push(`  -d '${req.body.replace(/'/g, "\\'")}'`);
  }
  return lines.join(" \\\n");
}

function generateFetch(req: ApiRequest): string {
  const bodyObj: Record<string, unknown> = {};
  bodyObj.method = req.method;
  const headers: Record<string, string> = {};
  for (const h of req.headers) {
    if (h.key && h.value) headers[h.key] = h.value;
  }
  if (req.authType === "bearer" && req.authValue) {
    headers["Authorization"] = `Bearer ${req.authValue}`;
  }
  if (req.authType === "basic" && req.authValue) {
    headers["Authorization"] = `Basic ${btoa(req.authValue)}`;
  }
  bodyObj.headers = headers;
  if (req.body && ["POST", "PUT", "PATCH"].includes(req.method)) {
    bodyObj.body = req.body;
  }
  return `fetch("${req.url}", ${JSON.stringify(bodyObj, null, 2)});`;
}

function generatePython(req: ApiRequest): string {
  const lines: string[] = [];
  lines.push("import requests");
  lines.push("");
  const headers: Record<string, string> = {};
  for (const h of req.headers) {
    if (h.key && h.value) headers[h.key] = h.value;
  }
  if (req.authType === "bearer" && req.authValue) {
    headers["Authorization"] = `Bearer ${req.authValue}`;
  }
  const methodLower = req.method.toLowerCase();
  const hasBody = req.body && ["POST", "PUT", "PATCH"].includes(req.method);
  const args: string[] = [`"${req.url}"`];
  if (Object.keys(headers).length > 0) {
    args.push(`headers=${JSON.stringify(headers, null, 2).replace(/\n/g, "\n    ")}`);
  }
  if (hasBody) {
    args.push(`data="""${req.body.replace(/"/g, '\\"')}"""`);
  }
  if (req.authType === "basic" && req.authValue) {
    const [u, p] = req.authValue.split(":");
    lines.push(`auth = ("${u || ""}", "${p || ""}")`);
    args.push("auth=auth");
  }
  lines.push(`response = requests.${methodLower}(${args.join(",\n    ")})`);
  lines.push("print(response.status_code)");
  lines.push("print(response.text)");
  return lines.join("\n");
}

function generateGo(req: ApiRequest): string {
  const lines: string[] = [];
  lines.push('package main');
  lines.push('');
  lines.push('import (');
  lines.push('\t"bytes"');
  lines.push('\t"fmt"');
  lines.push('\t"io"');
  lines.push('\t"net/http"');
  lines.push(')');
  lines.push('');
  lines.push('func main() {');
  const hasBody = req.body && ["POST", "PUT", "PATCH"].includes(req.method);
  if (hasBody) {
    lines.push(`\tbody := bytes.NewBufferString(\`${req.body.replace(/`/g, "` + \"`\" + `")}\`)`);
    lines.push(`\treq, err := http.NewRequest("${req.method}", "${req.url}", body)`);
  } else {
    lines.push(`\treq, err := http.NewRequest("${req.method}", "${req.url}", nil)`);
  }
  lines.push('\tif err != nil {');
  lines.push('\t\tfmt.Println("Error:", err)');
  lines.push('\t\treturn');
  lines.push('\t}');
  for (const h of req.headers) {
    if (h.key && h.value) {
      lines.push(`\treq.Header.Set("${h.key}", "${h.value}")`);
    }
  }
  if (req.authType === "bearer" && req.authValue) {
    lines.push(`\treq.Header.Set("Authorization", "Bearer ${req.authValue}")`);
  }
  if (req.authType === "basic" && req.authValue) {
    const [u, p] = req.authValue.split(":");
    lines.push(`\treq.SetBasicAuth("${u || ""}", "${p || ""}")`);
  }
  lines.push('');
  lines.push('\tclient := &http.Client{}');
  lines.push('\tresp, err := client.Do(req)');
  lines.push('\tif err != nil {');
  lines.push('\t\tfmt.Println("Error:", err)');
  lines.push('\t\treturn');
  lines.push('\t}');
  lines.push('\tdefer resp.Body.Close()');
  lines.push('');
  lines.push('\tbodyBytes, _ := io.ReadAll(resp.Body)');
  lines.push('\tfmt.Println(resp.Status)');
  lines.push('\tfmt.Println(string(bodyBytes))');
  lines.push('}');
  return lines.join("\n");
}

const LANGUAGE_LABELS: Record<Lang, string> = {
  curl: "cURL",
  fetch: "fetch (JS)",
  python: "Python",
  go: "Go",
};

export default function CodeSnippet({ request }: CodeSnippetProps) {
  const [lang, setLang] = useState<Lang>("curl");
  const [copied, setCopied] = useState(false);

  if (!request) {
    return (
      <div className="border-t border-slate-700 p-4">
        <p className="text-sm text-slate-500">
          Send a request to see code snippet
        </p>
      </div>
    );
  }

  const generators: Record<Lang, (r: ApiRequest) => string> = {
    curl: generateCurl,
    fetch: generateFetch,
    python: generatePython,
    go: generateGo,
  };

  const snippet = generators[lang](request);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(snippet);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback
    }
  };

  return (
    <div className="border-t border-slate-700">
      <div className="flex items-center justify-between px-4 pt-4 pb-2">
        <h3 className="text-sm font-semibold text-slate-300">
          Code Snippet
        </h3>
        <div className="flex items-center gap-2">
          <select
            value={lang}
            onChange={(e) => setLang(e.target.value as Lang)}
            className="rounded border border-slate-700 bg-slate-800 px-2 py-1 text-xs text-slate-300"
          >
            {Object.entries(LANGUAGE_LABELS).map(([val, label]) => (
              <option key={val} value={val}>
                {label}
              </option>
            ))}
          </select>
          <button onClick={handleCopy} className="tool-btn-ghost text-xs py-1">
            {copied ? "Copied!" : "Copy"}
          </button>
        </div>
      </div>
      <pre className="mx-4 mb-4 max-h-48 overflow-auto rounded-lg bg-slate-950 p-3 text-xs text-slate-300">
        <code>{snippet}</code>
      </pre>
    </div>
  );
}
