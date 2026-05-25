"use client";

import { useState } from "react";
import { Collection, ApiRequest } from "@/lib/types";

interface CollectionPanelProps {
  collections: Collection[];
  history: ApiRequest[];
  onSelectRequest: (req: ApiRequest) => void;
  onAddCollection: (name: string) => void;
  onDeleteCollection: (id: string) => void;
  onSaveToCollection: (collectionId: string, request: ApiRequest) => void;
  onClearHistory: () => void;
  currentRequest: ApiRequest | null;
}

const METHOD_COLORS: Record<string, string> = {
  GET: "text-green-400",
  POST: "text-blue-400",
  PUT: "text-orange-400",
  PATCH: "text-orange-400",
  DELETE: "text-red-400",
  HEAD: "text-yellow-400",
  OPTIONS: "text-purple-400",
};

export default function CollectionPanel({
  collections,
  history,
  onSelectRequest,
  onAddCollection,
  onDeleteCollection,
  onSaveToCollection,
  onClearHistory,
  currentRequest,
}: CollectionPanelProps) {
  const [showNewInput, setShowNewInput] = useState(false);
  const [newName, setNewName] = useState("");
  const [expandedCollections, setExpandedCollections] = useState<
    Record<string, boolean>
  >({});
  const [expandedHistory, setExpandedHistory] = useState(true);
  const [saveToId, setSaveToId] = useState<string | null>(null);

  const toggleCollection = (id: string) => {
    setExpandedCollections((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleAddCollection = () => {
    if (newName.trim()) {
      onAddCollection(newName.trim());
      setNewName("");
      setShowNewInput(false);
    }
  };

  const handleSaveRequest = (collectionId: string) => {
    if (currentRequest) {
      onSaveToCollection(collectionId, currentRequest);
      setSaveToId(null);
    }
  };

  return (
    <div className="flex h-full flex-col overflow-hidden">
      {/* Collections */}
      <div className="border-b border-slate-700">
        <div className="flex items-center justify-between px-3 py-2">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Collections
          </h2>
          <button
            onClick={() => setShowNewInput(!showNewInput)}
            className="text-xs text-teal-400 hover:text-teal-300"
          >
            + New
          </button>
        </div>

        {showNewInput && (
          <div className="flex gap-1 px-3 pb-2">
            <input
              className="flex-1 rounded border border-slate-700 bg-slate-800 px-2 py-1 text-xs text-slate-200 placeholder-slate-500"
              placeholder="Collection name"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAddCollection()}
              autoFocus
            />
            <button
              onClick={handleAddCollection}
              className="rounded bg-teal-500 px-2 py-1 text-xs text-slate-950"
            >
              Add
            </button>
          </div>
        )}

        <div className="max-h-48 overflow-y-auto">
          {collections.length === 0 && (
            <p className="px-3 py-2 text-xs text-slate-600">
              No collections yet
            </p>
          )}
          {collections.map((col) => (
            <div key={col.id}>
              <div className="flex items-center justify-between px-3 py-1.5 hover:bg-slate-800/50">
                <button
                  onClick={() => toggleCollection(col.id)}
                  className="flex items-center gap-1 text-xs text-slate-300"
                >
                  <span className="text-slate-500">
                    {expandedCollections[col.id] ? "v" : ">"}
                  </span>
                  {col.name}
                  <span className="ml-1 text-slate-600">
                    ({col.requests.length})
                  </span>
                </button>
                <div className="flex gap-1">
                  {currentRequest && (
                    <button
                      onClick={() => {
                        if (saveToId === col.id) {
                          handleSaveRequest(col.id);
                        } else {
                          setSaveToId(col.id);
                        }
                      }}
                      className="text-[10px] text-teal-500 hover:text-teal-400"
                      title="Save current request here"
                    >
                      {saveToId === col.id ? "Save?" : "+"}
                    </button>
                  )}
                  <button
                    onClick={() => onDeleteCollection(col.id)}
                    className="text-[10px] text-red-500 hover:text-red-400"
                    title="Delete collection"
                  >
                    x
                  </button>
                </div>
              </div>
              {expandedCollections[col.id] && (
                <div className="border-l border-slate-700/50 ml-3">
                  {col.requests.map((req) => (
                    <button
                      key={req.id}
                      onClick={() => onSelectRequest(req)}
                      className="flex w-full items-center gap-2 px-3 py-1 text-left text-xs hover:bg-slate-800/50"
                    >
                      <span
                        className={`shrink-0 font-mono text-[10px] ${
                          METHOD_COLORS[req.method] || "text-slate-400"
                        }`}
                      >
                        {req.method}
                      </span>
                      <span className="truncate text-slate-400">
                        {req.url || "untitled"}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* History */}
      <div className="flex-1 overflow-hidden">
        <div className="flex items-center justify-between px-3 py-2">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            History
          </h2>
          <button
            onClick={onClearHistory}
            className="text-[10px] text-slate-600 hover:text-red-400"
          >
            Clear
          </button>
        </div>

        <div
          className="overflow-y-auto"
          style={{ maxHeight: "calc(100% - 32px)" }}
        >
          {history.length === 0 && (
            <p className="px-3 py-2 text-xs text-slate-600">
              No requests yet
            </p>
          )}
          {history.map((req) => (
            <button
              key={req.id}
              onClick={() => onSelectRequest(req)}
              className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-xs hover:bg-slate-800/50"
            >
              <span
                className={`shrink-0 font-mono text-[10px] ${
                  METHOD_COLORS[req.method] || "text-slate-400"
                }`}
              >
                {req.method}
              </span>
              <span className="truncate text-slate-500">{req.url}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
