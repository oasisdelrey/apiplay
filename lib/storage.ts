import { Collection, ApiRequest, EnvVar } from "./types";

const COLLECTIONS_KEY = "apiplay_collections";
const HISTORY_KEY = "apiplay_history";
const ENV_VARS_KEY = "apiplay_envvars";

export function getCollections(): Collection[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(COLLECTIONS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveCollections(collections: Collection[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(COLLECTIONS_KEY, JSON.stringify(collections));
}

export function getHistory(): ApiRequest[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveHistory(history: ApiRequest[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
}

export function getEnvVars(): EnvVar[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(ENV_VARS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveEnvVars(vars: EnvVar[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(ENV_VARS_KEY, JSON.stringify(vars));
}

export function replaceEnvVars(text: string, vars: EnvVar[]): string {
  let result = text;
  for (const v of vars) {
    result = result.replaceAll(`{{${v.key}}}`, v.value);
  }
  return result;
}

export function generateId(): string {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return Math.random().toString(36).substring(2, 15) + Date.now().toString(36);
}
