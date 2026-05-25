"use client";

import { useState } from "react";
import { EnvVar } from "@/lib/types";

interface EnvVarsProps {
  vars: EnvVar[];
  onChange: (vars: EnvVar[]) => void;
}

export default function EnvVars({ vars, onChange }: EnvVarsProps) {
  const [open, setOpen] = useState(true);

  const addVar = () => {
    onChange([...vars, { key: "", value: "" }]);
  };

  const removeVar = (index: number) => {
    onChange(vars.filter((_, i) => i !== index));
  };

  const updateVar = (index: number, field: "key" | "value", val: string) => {
    const updated = vars.map((v, i) =>
      i === index ? { ...v, [field]: val } : v
    );
    onChange(updated);
  };

  return (
    <div className="flex h-full flex-col border-l border-slate-700">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center justify-between px-3 py-2 text-xs font-bold uppercase tracking-wider text-slate-400 hover:text-slate-300"
      >
        <span>Env Vars</span>
        <span>{open ? "v" : "<"}</span>
      </button>

      {open && (
        <div className="flex flex-1 flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {vars.length === 0 && (
              <p className="text-xs text-slate-600">
                No environment variables yet
              </p>
            )}
            {vars.map((v, i) => (
              <div key={i} className="flex gap-1.5">
                <input
                  className="w-24 rounded border border-slate-700 bg-slate-800 px-2 py-1 text-xs text-slate-200 placeholder-slate-500"
                  placeholder="KEY"
                  value={v.key}
                  onChange={(e) => updateVar(i, "key", e.target.value)}
                />
                <input
                  className="flex-1 rounded border border-slate-700 bg-slate-800 px-2 py-1 text-xs text-slate-200 placeholder-slate-500"
                  placeholder="value"
                  value={v.value}
                  onChange={(e) => updateVar(i, "value", e.target.value)}
                />
                <button
                  onClick={() => removeVar(i)}
                  className="shrink-0 px-1 text-xs text-red-500 hover:text-red-400"
                >
                  x
                </button>
              </div>
            ))}
          </div>
          <div className="border-t border-slate-700 p-3">
            <button
              onClick={addVar}
              className="w-full rounded border border-dashed border-slate-700 py-1.5 text-xs text-slate-500 hover:text-teal-400 hover:border-teal-400/50 transition-colors"
            >
              + Add Variable
            </button>
            <p className="mt-2 text-[10px] text-slate-600 leading-relaxed">
              Use {"{{VARIABLE_NAME}}"} in URL, headers, or body to reference
              variables.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
