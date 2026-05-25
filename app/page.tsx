"use client";

import { useState, useEffect, useCallback } from "react";
import { Collection, ApiRequest, EnvVar } from "@/lib/types";
import {
  getCollections,
  saveCollections,
  getHistory,
  saveHistory,
  getEnvVars,
  saveEnvVars,
  generateId,
} from "@/lib/storage";
import CollectionPanel from "@/components/CollectionPanel";
import RequestBuilder from "@/components/RequestBuilder";
import EnvVars from "@/components/EnvVars";

export default function Home() {
  const [collections, setCollections] = useState<Collection[]>([]);
  const [history, setHistory] = useState<ApiRequest[]>([]);
  const [envVars, setEnvVars] = useState<EnvVar[]>([]);
  const [selectedRequest, setSelectedRequest] = useState<ApiRequest | null>(
    null
  );
  const [envPanelOpen, setEnvPanelOpen] = useState(true);

  // Load from localStorage on mount
  useEffect(() => {
    setCollections(getCollections());
    setHistory(getHistory());
    setEnvVars(getEnvVars());
  }, []);

  // Persist state changes
  const handleCollectionsChange = useCallback(
    (updated: Collection[]) => {
      setCollections(updated);
      saveCollections(updated);
    },
    []
  );

  const handleHistoryChange = useCallback(
    (updated: ApiRequest[]) => {
      setHistory(updated);
      saveHistory(updated);
    },
    []
  );

  const handleEnvVarsChange = useCallback(
    (updated: EnvVar[]) => {
      setEnvVars(updated);
      saveEnvVars(updated);
    },
    []
  );

  const handleSelectRequest = useCallback((req: ApiRequest) => {
    setSelectedRequest(req);
  }, []);

  const handleAddToHistory = useCallback(
    (req: ApiRequest) => {
      const updated = [req, ...history].slice(0, 100); // keep last 100
      handleHistoryChange(updated);
    },
    [history, handleHistoryChange]
  );

  const handleAddCollection = useCallback(
    (name: string) => {
      const newCol: Collection = {
        id: generateId(),
        name,
        requests: [],
      };
      handleCollectionsChange([...collections, newCol]);
    },
    [collections, handleCollectionsChange]
  );

  const handleDeleteCollection = useCallback(
    (id: string) => {
      handleCollectionsChange(collections.filter((c) => c.id !== id));
    },
    [collections, handleCollectionsChange]
  );

  const handleSaveToCollection = useCallback(
    (collectionId: string, request: ApiRequest) => {
      const updated = collections.map((col) => {
        if (col.id === collectionId) {
          return {
            ...col,
            requests: [...col.requests, request],
          };
        }
        return col;
      });
      handleCollectionsChange(updated);
    },
    [collections, handleCollectionsChange]
  );

  const handleClearHistory = useCallback(() => {
    handleHistoryChange([]);
  }, [handleHistoryChange]);

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Left Sidebar */}
      <div className="w-[250px] shrink-0 border-r border-slate-700 bg-slate-900 flex flex-col">
        <div className="border-b border-slate-700 px-3 py-3">
          <h1 className="text-sm font-bold text-teal-400">API Play</h1>
          <p className="text-[10px] text-slate-600">HTTP Client Tool</p>
        </div>
        <div className="flex-1 overflow-hidden">
          <CollectionPanel
            collections={collections}
            history={history}
            onSelectRequest={handleSelectRequest}
            onAddCollection={handleAddCollection}
            onDeleteCollection={handleDeleteCollection}
            onSaveToCollection={handleSaveToCollection}
            onClearHistory={handleClearHistory}
            currentRequest={selectedRequest}
          />
        </div>
        <div className="border-t border-slate-700 px-3 py-2">
          <button
            onClick={() => setEnvPanelOpen(!envPanelOpen)}
            className="text-xs text-slate-500 hover:text-teal-400 transition-colors"
          >
            {envPanelOpen ? "Hide Env Vars" : "Show Env Vars"}
          </button>
        </div>
      </div>

      {/* Center: Request Builder */}
      <div className="flex flex-1 flex-col overflow-hidden">
        <RequestBuilder
          envVars={envVars}
          onAddToHistory={handleAddToHistory}
          requestToLoad={selectedRequest}
        />
      </div>

      {/* Right Panel: Env Vars */}
      <div
        className={`shrink-0 transition-all duration-200 ${
          envPanelOpen ? "w-[300px]" : "w-0 overflow-hidden"
        }`}
      >
        {envPanelOpen && (
          <EnvVars vars={envVars} onChange={handleEnvVarsChange} />
        )}
      </div>
    </div>
  );
}
