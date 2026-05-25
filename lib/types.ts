export interface ApiRequest {
  id: string;
  method: string;
  url: string;
  headers: { key: string; value: string }[];
  body: string;
  authType: "none" | "basic" | "bearer";
  authValue: string;
  createdAt: string;
}

export interface ApiResponse {
  status: number;
  statusText: string;
  headers: Record<string, string>;
  body: string;
  timing: number;
}

export interface Collection {
  id: string;
  name: string;
  requests: ApiRequest[];
}

export interface EnvVar {
  key: string;
  value: string;
}
