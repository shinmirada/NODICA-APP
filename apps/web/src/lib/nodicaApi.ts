/** API del MVP. Todas las llamadas usan el proxy local de Vite; las claves nunca viajan en el bundle. */
export type TrainingSource = { id: string; title: string; version: string };
export type TrainingAskRequest = {
  question: string;
  response_language: "es" | "en";
  session_id?: string;
  allow_external: boolean;
  synthetic_data_confirmed: boolean;
};
export type TrainingAskResponse = {
  answer: string;
  mode: string;
  session_id: string;
  citations: TrainingSource[];
  policy_version: string;
  trace_id: string;
  warnings: string[];
  independent_agent: string;
};
export type ReviewFile = { path: string; content: string };
export type ReviewFinding = {
  id: string;
  file: string;
  line: number;
  category: string;
  rule: string;
  severity: "critical" | "high" | "medium" | "low";
  evidence: string;
  description: string;
  mitigation: string;
  origin: string;
  confidence: string;
  status: string;
};
export type AgentReport = {
  role: string;
  status: string;
  observations: string[];
  claims: { file: string; line: number; claim: string; recommendation: string; evidence_matches_source: boolean }[];
  error_code: string | null;
  model: string | null;
};
export type CouncilResponse = {
  findings: ReviewFinding[];
  scanned_files: number;
  mode: string;
  policy_version: string;
  trace_id: string;
  executed_code: boolean;
  warnings: string[];
  agent_reports: AgentReport[];
  arbiter_summary: string | null;
  decision: string;
};
export type AgentStatus = {
  service: string;
  company_scope: string;
  auth_mode: string;
  policy_version: string;
  external_llm_enabled: boolean;
  models: Record<string, { configured: boolean; provider: string | null }>;
  static_scanner: boolean;
  semantic_rag: boolean;
  production_ready: boolean;
  knowledge_lab_enabled: boolean;
};

async function api<T>(path: string, init: RequestInit = {}, language: "es" | "en" = "es"): Promise<T> {
  let response: Response;
  try {
    response = await fetch(path, { ...init, headers: { "Content-Type": "application/json", ...init.headers } });
  } catch (error) {
    if (init.signal?.aborted) throw error;
    throw new Error(language === "en"
      ? "Could not connect to FastAPI. Check port 8000 and restart Vite if its configuration changed."
      : "No se pudo contactar con FastAPI. Comprueba el puerto 8000 y reinicia Vite si cambiaste su configuración.");
  }
  if (!response.ok) {
    const messages: Record<number, string> = {
      401: "Acceso de demostración no autorizado. Comprueba que el token local sea igual en Vite y FastAPI.",
      403: "Tu identidad no tiene permisos para esta operación.",
      404: "La ruta o sesión no está disponible. Si reiniciaste FastAPI, crea una nueva consulta.",
      422: "El archivo o la solicitud no cumple los límites del servidor. Usa datos sintéticos y revisa el tamaño y formato.",
      503: "La API necesita configuración de acceso o el proveedor no está disponible.",
    };
    const english: Record<number, string> = {
      401: "Unauthorized access. Check that the local Vite and FastAPI tokens match.",
      403: "You do not have permission to perform this action.",
      404: "This endpoint or session is unavailable. Start a new chat if FastAPI was restarted.",
      422: "The request does not meet server requirements. Check synthetic data, file size and format.",
      503: "The API needs configuration or the provider is unavailable.",
    };
    const errors = language === "en" ? english : messages;
    throw new Error(errors[response.status] || (language === "en"
      ? `FastAPI returned HTTP ${response.status}. Check the backend console.`
      : `FastAPI respondió HTTP ${response.status}. Revisa el terminal del backend.`));
  }
  return (await response.json()) as T;
}

export async function askTraining(request: TrainingAskRequest, signal?: AbortSignal): Promise<TrainingAskResponse> {
  const response = await api<TrainingAskResponse>("/api/v1/training/ask", {
    method: "POST", body: JSON.stringify(request), signal,
  }, request.response_language);
  if (typeof response.answer !== "string" || typeof response.session_id !== "string" || !Array.isArray(response.citations)) {
    throw new Error(request.response_language === "en" ? "Learning Core returned an invalid response." : "Learning Core devolvió una respuesta incompatible.");
  }
  return response;
}

export async function reviewCode(request: {
  files: ReviewFile[];
  focus: "full" | "security" | "quality";
  response_language: "es" | "en";
  allow_external: boolean;
  synthetic_data_confirmed: boolean;
}, signal?: AbortSignal): Promise<CouncilResponse> {
  const response = await api<CouncilResponse>("/api/v1/reviews/council", {
    method: "POST", body: JSON.stringify(request), signal,
  }, request.response_language);
  if (!Array.isArray(response.findings) || !Array.isArray(response.agent_reports) || typeof response.mode !== "string") {
    throw new Error(request.response_language === "en" ? "Code Core returned an invalid report." : "Code Core devolvió un informe incompatible.");
  }
  return response;
}

export async function getAgentsStatus(signal?: AbortSignal, language: "es" | "en" = "es"): Promise<AgentStatus> {
  const response = await api<AgentStatus>("/api/v1/agents/status", { signal }, language);
  if (!response.models || typeof response.external_llm_enabled !== "boolean") {
    throw new Error(language === "en" ? "The AI service status response is invalid." : "La respuesta del estado de agentes no es válida.");
  }
  return response;
}
