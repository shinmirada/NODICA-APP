import {
  lazy,
  Suspense,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  Activity,
  Archive,
  Bell,
  BookOpen,
  Building2,
  Check,
  CheckCheck,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  Clock3,
  Code2,
  Download,
  ExternalLink,
  FileCode2,
  FileText,
  Folder,
  GraduationCap,
  History,
  Home,
  Layers3,
  Lightbulb,
  Link2,
  ListFilter,
  LockKeyhole,
  Menu,
  MessageSquare,
  MoreHorizontal,
  Play,
  Plus,
  Search,
  Send,
  Settings2,
  ShieldCheck,
  Sparkles,
  Users,
  X,
  XCircle,
  Zap,
  RotateCcw,
  TriangleAlert,
  Upload,
  PanelRightClose,
  LogOut,
} from "lucide-react";
import {
  initialDocs,
  initialUsers,
  lessons,
  codeFiles,
  type Doc,
  type Role,
} from "./data";
import type { editor } from "monaco-editor";
import Markdown from "react-markdown";
import { translate, type Language } from "./i18n";
import { detectQuestionLanguage } from "./lib/questionLanguage";
import remarkGfm from "remark-gfm";
import {
  askTraining, reviewCode, getAgentsStatus,
  type TrainingSource, type CouncilResponse, type AgentStatus,
} from "./lib/nodicaApi";
const CodeEditor = lazy(() => import("./Editor"));
type Route =
  | "Inicio"
  | "Mi aprendizaje"
  | "Asistente IA"
  | "Revisión de código"
  | "Documentos"
  | "Administración"
  | "Reporte técnico"
  | "Invitación";
type Message = {
  id: string;
  question: string;
  answer: string;
  source?: Doc; // Historical frontend-only demonstration messages.
  error?: boolean;
  threadId?: string;
  sessionId?: string;
  mode?: string;
  citations?: TrainingSource[];
};
type Audit = { text: string; date: string; actor: string };
type Scan = {
  status: "idle" | "running" | "completed" | "error";
  phase: number;
  duration: number;
  file: string;
  content: string;
  finding: boolean;
  report?: CouncilResponse;
  errorMessage?: string;
};
const routes: Route[] = [
  "Inicio",
  "Mi aprendizaje",
  "Asistente IA",
  "Revisión de código",
  "Documentos",
  "Administración",
];
const routeIcons = [Home, GraduationCap, Sparkles, Code2, FileText, Settings2];
const roles: Role[] = [
  "Administrador",
  "Colaborador",
  "Desarrollador",
  "Líder técnico",
];
const uid = () => crypto.randomUUID();
function read<T>(key: string, fallback: T): T {
  try {
    return (
      JSON.parse(localStorage.getItem("nodica." + key) || "null") ?? fallback
    );
  } catch {
    return fallback;
  }
}
function useStored<T>(key: string, fallback: T) {
  const [v, set] = useState<T>(() => read(key, fallback));
  useEffect(() => {
    try {
      localStorage.setItem("nodica." + key, JSON.stringify(v));
    } catch {
      /* Storage may be unavailable in private browsing. */
    }
  }, [key, v]);
  return [v, set] as const;
}
function Badge({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: string;
}) {
  return <span className={"badge " + tone}>{children}</span>;
}
function Button({
  children,
  onClick,
  variant = "secondary",
  disabled = false,
  type = "button",
  ...rest
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: string;
  disabled?: boolean;
  type?: "button" | "submit";
  "aria-label"?: string;
}) {
  return (
    <button
      type={type}
      className={"btn " + variant}
      onClick={onClick}
      disabled={disabled}
      {...rest}
    >
      {children}
    </button>
  );
}
function agentLabel(value: string) {
  return ({ PRIMARY: "Principal", SECURITY: "Seguridad", QUALITY: "Calidad", primary: "Principal", security: "Seguridad", quality: "Calidad", training: "Capacitación", completed: "Completado", failed: "Falló", skipped: "Omitido", running: "En curso", pending: "Pendiente" } as Record<string, string>)[value] || value;
}
const findingCopy: Record<string, string> = {
  "possible-empty-average": "Posible promedio de un arreglo vacío",
  "Possible division by zero if values is an empty array.": "Si el arreglo está vacío, el cálculo puede producir una división por cero.",
  "Define the empty-array behavior and add a guard and a test case.": "Define cómo manejar un arreglo vacío, agrega una validación y crea una prueba para ese caso.",
  "Pattern findings may be false positives. No source code was executed.": "Las coincidencias de patrones pueden ser falsos positivos. No se ejecutó código fuente.",
  "Model observations are not verified findings. Human review is mandatory.": "Las observaciones de los modelos no son hallazgos verificados. Se requiere revisión humana.",
};
function findingText(value: string): string {
  return findingCopy[value] ?? value;
}
function severityText(value: string): string {
  return ({ low: "baja", medium: "media", high: "alta", critical: "crítica" } as Record<string, string>)[value] ?? value;
}
function Empty({
  icon: Icon = FileText,
  title,
  children,
  action,
}: {
  icon?: typeof FileText;
  title: string;
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="empty">
      <span className="empty-icon">
        <Icon size={26} />
      </span>
      <h3>{title}</h3>
      <p>{children}</p>
      {action}
    </div>
  );
}
function Modal({
  title,
  children,
  onClose,
  wide = false,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
  wide?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const previous = document.activeElement as HTMLElement;
    ref.current?.showModal();
    return () => previous?.focus();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby="modal-title"
      className={wide ? "modal wide" : "modal"}
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
    >
      <div className="modal-head">
        <h2 id="modal-title">{title}</h2>
        <button className="icon-btn" onClick={onClose} aria-label="Cerrar / Close">
          <X size={20} />
        </button>
      </div>
      {children}
    </dialog>
  );
}
export default function App() {
  const [language, setLanguage] = useStored<Language>("language", "en");
  const tr = (value: string) => translate(value, language);
  const [route, setRoute] = useState<Route>(() => decodeRoute());
  const [role, setRole] = useStored<Role>("role", "Administrador");
  const [docs, setDocs] = useStored<Doc[]>("docs", initialDocs);
  const [done, setDone] = useStored<number>("done", 2);
  const [assigned, setAssigned] = useStored("assigned", true);
  const [lesson, setLesson] = useState(Math.min(done, 4));
  const [answer, setAnswer] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const [messages, setMessages] = useStored<Message[]>("messages", []);
  const [audit, setAudit] = useStored<Audit[]>("audit", []);
  const [users, setUsers] = useStored("users", initialUsers);
  const [company, setCompany] = useStored("company", "Horizonte Labs");
  const [preference, setPreference] = useStored("preference", "");
  const [draftPreference, setDraftPreference] = useState(preference);
  const [decision, setDecision] = useStored(
    "decision",
    "Pendiente de validación",
  );
  const [decisionReason, setDecisionReason] = useStored("decisionReason", "");
  const [owner, setOwner] = useStored("owner", "Lucía Fernández");
  const [scan, setScan] = useStored<Scan>("scan", {
    status: "idle",
    phase: 0,
    duration: 0,
    file: "src/utils/metrics.ts",
    content: codeFiles["src/utils/metrics.ts"],
    finding: false,
  });
  const [file, setFile] = useState("src/utils/metrics.ts");
  const [files, setFiles] = useStored<Record<string, string>>(
    "files",
    codeFiles,
  );
  const [mobile, setMobile] = useState(false);
  const [modal, setModal] = useState<string | null>(null);
  const [source, setSource] = useState<Doc | null>(null);
  const [toast, setToast] = useState("");
  const [query, setQuery] = useState("");
  const [docQuery, setDocQuery] = useState("");
  const [docFilter, setDocFilter] = useState("Todos");
  const [chatInput, setChatInput] = useState("");
  const [questionMismatch, setQuestionMismatch] = useState<Language | null>(null);
  const [busy, setBusy] = useState(false);
  const [externalTraining, setExternalTraining] = useState(false);
  const [externalReview, setExternalReview] = useState(false);
  const [syntheticConfirmed, setSyntheticConfirmed] = useState(false);
  const [agentStatus, setAgentStatus] = useState<AgentStatus | null>(null);
  const [agentStatusError, setAgentStatusError] = useState("");
  const [selectedChat, setSelectedChat] = useState<string | null>(null);
  const [adminTab, setAdminTab] = useState("General");
  const [reviewTab, setReviewTab] = useState("Hallazgo");
  const [reason, setReason] = useState("");
  const [policyDraft, setPolicyDraft] = useStored(
    "policyDraft",
    initialDocs[0].body,
  );
  const [draftCompany, setDraftCompany] = useState(company);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<Role>("Colaborador");
  const [uploadState, setUploadState] = useState("");
  const [docDraft, setDocDraft] = useState<Doc | null>(null);
  const [changeNote, setChangeNote] = useState("");
  const [findingOpen, setFindingOpen] = useState(true);
  const sidebarRef = useRef<HTMLElement | null>(null);
  const editorRef = useRef<editor.IStandaloneCodeEditor | null>(null);
  const chatAbort = useRef<AbortController | null>(null);
  const scanStart = useRef(0);
  const scanAbort = useRef<AbortController | null>(null);
  const mainRef = useRef<HTMLElement>(null);
  const chatEnd = useRef<HTMLDivElement>(null);
  const allowed = (r: string) =>
    !(r === "Administración" && role !== "Administrador") &&
    !(
      ["Revisión de código", "Reporte técnico"].includes(r) &&
      role === "Colaborador"
    );
  const canDecide = role === "Administrador" || role === "Líder técnico";
  const canManage = role === "Administrador";
  const published = docs.filter((d) => d.status === "Publicado");
  const visibleDocs = docs.filter((d) => canManage || d.status === "Publicado");
  const notify = (text: string) => setToast(text);
  const log = (text: string) =>
    setAudit((prev) => [
      { text, date: new Date().toISOString(), actor: role },
      ...prev,
    ]);
  const navigate = (r: Route) => {
    location.hash = encodeURIComponent(r);
    setRoute(r);
    setMobile(false);
    setModal(null);
    setSource(null);
  };
  useEffect(() => {
    const onHash = () => {
      setRoute(decodeRoute());
      setMobile(false);
      setSource(null);
    };
    addEventListener("hashchange", onHash);
    return () => removeEventListener("hashchange", onHash);
  }, []);
  useEffect(() => {
    document.documentElement.lang = language;
    document.title = tr(route) + " · NÓDICA";
    window.scrollTo(0, 0);
    mainRef.current?.focus({ preventScroll: true });
  }, [route, language]);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 4500);
    return () => clearTimeout(t);
  }, [toast]);
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setModal("search");
      }
      if (e.key === "Escape") setMobile(false);
    };
    addEventListener("keydown", handler);
    return () => removeEventListener("keydown", handler);
  }, []);
  useEffect(() => {
    if (busy)
      chatEnd.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [busy]);
  useEffect(
    () => () => {
      chatAbort.current?.abort();
      scanAbort.current?.abort();
    },
    [],
  );
  useEffect(() => {
    const controller = new AbortController();
    getAgentsStatus(controller.signal, language).then(setAgentStatus).catch((error: unknown) => {
      if (!controller.signal.aborted) setAgentStatusError(error instanceof Error ? error.message : "Error consultando agentes");
    });
    return () => controller.abort();
  }, [language]);
  useEffect(() => {
    if (scan.status === "running" || (scan.status === "completed" && !scan.report)) {
      setScan((prev) => ({ ...prev, status: "idle", phase: 0, finding: false }));
      notify("La revisión anterior se interrumpió. Puedes iniciarla de nuevo.");
    }
  }, []); // A refresh never invents a completed scan.
  useEffect(() => {
    if (!mobile) return;
    const previous = document.activeElement as HTMLElement;
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const panel = sidebarRef.current;
    const focusable = () =>
      Array.from(
        panel?.querySelectorAll<HTMLElement>("a[href],button:not(:disabled)") ||
          [],
      );
    focusable()[0]?.focus();
    const trap = (e: KeyboardEvent) => {
      if (e.key !== "Tab") return;
      const items = focusable();
      if (e.shiftKey && document.activeElement === items[0]) {
        e.preventDefault();
        items.at(-1)?.focus();
      } else if (!e.shiftKey && document.activeElement === items.at(-1)) {
        e.preventDefault();
        items[0]?.focus();
      }
    };
    panel?.addEventListener("keydown", trap);
    return () => {
      document.body.style.overflow = oldOverflow;
      panel?.removeEventListener("keydown", trap);
      previous?.focus({ preventScroll: true });
    };
  }, [mobile]);
  const threadIdFor = (m: Message) => m.threadId ?? m.id;
  const recentThreads = messages
    .slice()
    .reverse()
    .filter((m, i, all) => all.findIndex((candidate) => threadIdFor(candidate) === threadIdFor(m)) === i);
  const activeMessages = selectedChat === "new"
    ? []
    : selectedChat
      ? messages.filter((m) => threadIdFor(m) === selectedChat)
      : messages;
  async function ask(question: string) {
    const clean = question.trim();
    if (busy || !clean) return;
    const detected = detectQuestionLanguage(clean);
    if (detected && detected !== language) {
      setQuestionMismatch(detected);
      return;
    }
    setQuestionMismatch(null);
    const threadId = selectedChat && selectedChat !== "new" ? selectedChat : uid();
    const previous = [...messages].reverse().find((m) => threadIdFor(m) === threadId);
    const controller = new AbortController();
    chatAbort.current = controller;
    setChatInput("");
    setBusy(true);
    setSelectedChat(threadId);
    try {
      // The backend enforces separate server enablement and explicit synthetic-data consent.
      const reply = await askTraining(
        {
          question: clean,
          response_language: language,
          session_id: previous?.sessionId ?? undefined,
          allow_external: externalTraining && syntheticConfirmed,
          synthetic_data_confirmed: externalTraining && syntheticConfirmed,
        },
        controller.signal,
      );
      if (controller.signal.aborted) return;
      setMessages((items) => [
        ...items,
        {
          id: uid(),
          threadId,
          sessionId: reply.session_id,
          question: clean,
          answer: reply.answer,
          mode: reply.mode,
          citations: reply.citations,
        },
      ]);
    } catch (err) {
      if (controller.signal.aborted) return;
      setMessages((items) => [
        ...items,
        {
          id: uid(),
          threadId,
          sessionId: previous?.sessionId,
          question: clean,
          answer: err instanceof Error ? err.message : tr("No fue posible conectar con la API de NÓDICA."),
          error: true,
        },
      ]);
    } finally {
      if (chatAbort.current === controller) {
        chatAbort.current = null;
        setBusy(false);
      }
    }
  }
  function cancelAsk() {
    chatAbort.current?.abort();
    chatAbort.current = null;
    setBusy(false);
    notify("Consulta cancelada. Comprueba el estado antes de volver a enviarla.");
  }
  async function runScan() {
    if (scan.status === "running") return;
    const content = files[file] || "";
    if (!content.trim()) { notify("Selecciona un archivo de código con contenido"); return; }
    const bytes = new TextEncoder().encode(content).length;
    if (bytes > 40000) { notify("FastAPI admite hasta 40 KB por archivo. Usa un fragmento sintético menor."); return; }
    if (!/^[a-zA-Z0-9_./+@-]+$/.test(file) || !/\.(py|js|jsx|ts|tsx|java|go|json|yml|yaml)$/.test(file)) {
      notify("Nombre o extensión no admitidos por FastAPI: utiliza un archivo de código con ruta relativa segura."); return;
    }
    const controller = new AbortController();
    scanAbort.current = controller;
    setDecision("Pendiente de validación");
    setDecisionReason("");
    setFindingOpen(true);
    scanStart.current = performance.now();
    setScan({ status: "running", phase: 0, duration: 0, file, content, finding: false });
    try {
      const report = await reviewCode({
        files: [{ path: file, content }],
        focus: "full",
        response_language: language,
        allow_external: externalReview && syntheticConfirmed,
        synthetic_data_confirmed: externalReview && syntheticConfirmed,
      }, controller.signal);
      if (controller.signal.aborted) return;
      setScan({
        status: "completed", phase: 4,
        duration: Math.round(performance.now() - scanStart.current),
        file, content, finding: report.findings.length > 0, report,
      });
      log(`Revisión FastAPI (${report.mode}) · ${file} · ${report.findings.length} hallazgos`);
    } catch (err) {
      if (controller.signal.aborted) return;
      setScan({
        status: "error", phase: 0,
        duration: Math.round(performance.now() - scanStart.current),
        file, content, finding: false,
        errorMessage: err instanceof Error ? err.message : tr("Error inesperado al revisar el código."),
      });
    } finally {
      if (scanAbort.current === controller) scanAbort.current = null;
    }
  }
  function cancelScan() {
    scanAbort.current?.abort();
    scanAbort.current = null;
    setScan((prev) => ({ ...prev, status: "idle", phase: 0, finding: false }));
    notify("Solicitud cancelada en la interfaz. Los archivos siguen guardados localmente.");
  }
  function decide(value: string) {
    if (!reason.trim()) {
      notify("Añade el motivo de la decisión");
      return;
    }
    setDecision(value);
    setDecisionReason(reason.trim());
    log(value + " · " + reason.trim());
    setReason("");
    notify("Decisión guardada en este dispositivo");
  }
  function exportReport() {
    if (scan.status !== "completed" || !scan.report) return;
    const data = {
      producto: "NÓDICA", origen: "FastAPI - Code Core",
      organizacion_visual: company, // The demo organization label is NOT an authenticated tenant.
      archivo: scan.file, duracion_ms: scan.duration,
      advertencia: "Requiere revisión humana; sin ejecución de código ni certificación de seguridad.",
      resultado: scan.report,
      decision_humana_local: { estado: decision, motivo: decisionReason, responsable: owner },
    };
    download("nodica-reporte-api.json", JSON.stringify(data, null, 2), "application/json");
    log("Reporte real de FastAPI exportado a JSON");
  }
  async function uploadDocument(f?: File) {
    if (!f) return;
    setUploadState("Validando " + f.name + "…");
    if (f.size > 2_000_000 || !f.name.match(/\.(txt|md)$/i)) {
      setUploadState(
        "Archivo rechazado. Selecciona un .txt o .md de hasta 2 MB.",
      );
      return;
    }
    let body = "";
    try {
      body = await f.text();
    } catch {
      setUploadState("No se pudo leer el archivo. Intenta de nuevo.");
      return;
    }
    if (
      /-----BEGIN .*PRIVATE KEY-----|(?:api[_-]?key|password|secret)\s*[:=]\s*["']?[\w\-]{8,}|(?:sk-|AKIA)[a-zA-Z0-9]{16,}/i.test(
        body,
      )
    ) {
      setUploadState(
        "Archivo rechazado: posible credencial. Retírala antes de continuar.",
      );
      return;
    }
    if (!body.trim()) {
      setUploadState("El archivo está vacío. Selecciona otro documento.");
      return;
    }
    setDocDraft({
      id: uid(),
      title: f.name.replace(/\.[^.]+$/, ""),
      version: "0.1",
      classification: "Interno",
      owner: "Ana Martínez",
      scope: "Ingeniería",
      date: "20 nov 2026",
      status: "Borrador",
      body,
      changes: "Documento añadido desde archivo local.",
    });
    setUploadState(
      "Validado. Revisa los metadatos antes de guardar el borrador.",
    );
  }
  async function uploadCode(f?: File) {
    if (!f) return;
    if (scan.status === "running") {
      notify(
        "Espera a que termine la revisión o cancélala antes de cargar otro archivo.",
      );
      return;
    }
    if (f.size > 40_000 || !f.name.match(/^[A-Za-z0-9_+@-]+\.(py|ts|tsx|js|jsx|java|go|json|yml|yaml)$/i)) {
      notify("Usa un archivo de código con nombre seguro y máximo 40 KB");
      return;
    }
    const text = await f.text();
    if (
      /-----BEGIN .*PRIVATE KEY-----|(?:sk-|AKIA)[a-zA-Z0-9]{16,}/.test(text)
    ) {
      notify("Archivo rechazado: posible secreto");
      return;
    }
    setFiles((prev) => ({ ...prev, [f.name]: text }));
    setFile(f.name);
    setScan((s) => ({ ...s, status: "idle", finding: false }));
    notify("Archivo cargado localmente. No se ha enviado a ningún servidor.");
  }
  function openSource(d: Doc) {
    setSource({ ...d });
  }
  const titleBlock = (
    title: string,
    description: string,
    action?: ReactNode,
  ) => (
    <div className="page-heading">
      <div>
        <div className="eyebrow">{tr("TU ESPACIO DE TRABAJO")}</div>
        <h1>{tr(title)}</h1>
        <p>{tr(description)}</p>
      </div>
      {action}
    </div>
  );
  const sourceButton = (d: Doc) => (
    <button className="source-link" onClick={() => openSource(d)}>
      <FileText size={15} />
      {tr(d.title)}
      <span>v{d.version}</span>
      <ExternalLink size={13} />
    </button>
  );
  const auditList = () =>
    audit.length ? (
      <div className="activity-list">
        {audit.slice(0, 12).map((a, i) => (
          <div key={i}>
            <span className="activity-icon">
              <History size={15} />
            </span>
            <div>
              <strong>{a.text}</strong>
              <p>
                {a.actor} ·{" "}
                {new Date(a.date).toLocaleString(language === "en" ? "en-US" : "es-CO", {
                  timeZone: "America/Bogota",
                  dateStyle: "short",
                  timeStyle: "short",
                })}
              </p>
            </div>
          </div>
        ))}
      </div>
    ) : (
      <Empty icon={History} title={tr("Todo comienza aquí")}>{" "}{tr("Las decisiones y publicaciones que realices aparecerán en este historial local.")}{" "}</Empty>
    );
  function evidence() {
    const report = scan.report;
    if (!report) return <p>{tr("No hay resultados verificados del backend para esta revisión.")}</p>;
    return (
      <>
        {report.findings.map((finding) => (
          <section key={finding.id} className="panel" style={{ padding: 12, marginBottom: 12 }}>
            <div className="row wrap">
              <Badge tone={finding.severity === "high" || finding.severity === "critical" ? "warning" : "info"}>{" "}{tr("Severidad:")}{" "}{tr(severityText(finding.severity))}
              </Badge>
              <Badge>{tr("Revisión humana requerida")}</Badge>
            </div>
            <h3 className="finding-title" title={finding.rule}>{tr(findingText(finding.rule))}</h3>
            <p>{tr(findingText(finding.description))}</p>
            <div className="evidence-facts">
              <div><span>{tr("Archivo y línea")}</span><strong>{finding.file}:{finding.line}</strong></div>
              <div><span>{tr("Origen")}</span><strong title={`${finding.origin} · ${finding.confidence}`}>{finding.origin === "static_rule" ? tr("Regla estática") : finding.origin} · {finding.confidence === "pattern_match_unverified" ? tr("Patrón sin verificar") : finding.confidence}</strong></div>
              <div><span>{tr("Evidencia")}</span><code>{finding.evidence}</code></div>
            </div>
            <div className="notice info"><Lightbulb size={18}/><p>{tr(findingText(finding.mitigation))}</p></div>
          </section>
        ))}
        {report.arbiter_summary && (
          <div className="notice info">
            <Sparkles size={18} />
            <div className="code-core-summary">
              <strong>{tr("Resumen Code Core:")}</strong>
              <div className="code-core-markdown">
                <Markdown remarkPlugins={[remarkGfm]} skipHtml components={{ img: () => null }}>
                  {report.arbiter_summary}
                </Markdown>
              </div>
            </div>
          </div>
        )}
        <details className="details">
          <summary>{tr("Estado real de los agentes y advertencias")}</summary>
          <div className="trace">
            {report.agent_reports.map((agent) => (
              <div key={agent.role}>
                <ShieldCheck size={18}/>
                <section>
                  <strong>{tr(agentLabel(agent.role))}: {tr(agentLabel(agent.status))}</strong>
                  <p>{agent.model || "Sin invocación de modelo externo"}{agent.error_code && <span role="alert">{" "}{tr("· Error:")}{" "}{agent.error_code}</span>}</p>
                  {agent.claims.map((c, i) => <p key={i}>{c.claim} — {c.recommendation}</p>)}
                </section>
              </div>
            ))}
          </div>
          {report.warnings.map((warning, index) => <p className="supporting" key={index}>{tr(findingText(warning))}</p>)}
        </details>
        {decisionReason && <div className="notice"><CheckCircle2 size={18}/><p><strong>{tr("Decisión local:")}</strong> {tr(decision)} — {decisionReason}</p></div>}
      </>
    );
  }
  function renderHome() {
    return (
      <>
        {titleBlock(
          "Buen día, Ana",
          "Tu siguiente paso, el conocimiento de tu equipo y todo lo que necesitas para avanzar.",
          <div className="date-label">
            <span className="status-dot" />{" "}{tr("Espacio de trabajo ·")}{" "}{company}
          </div>,
        )}
        <div className="home-hero-grid">
          <section className="learning-hero">
            <div className="hero-art" aria-hidden="true">
              <div />
              <div />
              <div />
              <i />
              <i />
            </div>
            <div className="hero-content">
              <div className="hero-label">
                <GraduationCap size={19} />{" "}{tr("TU DESARROLLO, PASO A PASO")}{" "}</div>
              <h2>
                {assigned
                  ? tr("Haz espacio para\nlo que viene.")
                  : tr("Tu aprendizaje\ncomienza aquí.")}
              </h2>
              <p>
                {assigned
                  ? tr("Continúa tu incorporación a ingeniería. Un paso más cerca de tu primera contribución.")
                  : tr("Aún no tienes una ruta asignada. Consulta con tu responsable.")}
              </p>
              {assigned && (
                <>
                  <div className="progress-meta">
                    <span>{tr("Incorporación de ingeniería")}</span>
                    <strong>{done * 20}%</strong>
                  </div>
                  <progress
                    value={done}
                    max={5}
                    aria-label={tr("Avance de incorporación")}
                  />
                  <div className="hero-footer">
                    <Button
                      variant="light"
                      onClick={() => navigate("Mi aprendizaje")}
                    >
                      {done === 5
                        ? tr("Ver mi capacitación")
                        : tr("Continuar capacitación")}
                    </Button>
                    <span>{done}{" "}{tr("de 5 módulos")}</span>
                  </div>
                </>
              )}
              {!assigned && (
                <Button variant="light" onClick={() => setModal("help")}>{" "}{tr("Consultar con mi responsable")}{" "}</Button>
              )}
            </div>
          </section>
          <section className="mentor-card">
            <div className="row between">
              <span className="app-icon mint">
                <Sparkles size={24} />
              </span>
              <Badge tone="ai">{tr("TU MENTOR IA")}</Badge>
            </div>
            <h2>{tr("El conocimiento de tu equipo, a una pregunta.")}</h2>
            <p>{" "}{tr("Consulta procedimientos y políticas a través del asistente con fuentes identificadas y referencias verificables.")}{" "}</p>
            <div className="suggestion-preview">
              <MessageSquare size={17} />
              <span>{tr("¿Cómo creo mi primera rama?")}</span>
            </div>
            <Button variant="primary" onClick={() => navigate("Asistente IA")}>{" "}{tr("Abrir el asistente")}{" "}<Sparkles size={16} />
            </Button>
            <span className="supporting">
              <LockKeyhole size={13} />{" "}{tr("Citas disponibles cuando existen fuentes")}{" "}</span>
          </section>
        </div>
        <div className="section-heading">
          <div>
            <h2>{tr("Tu trabajo, conectado")}</h2>
            <p>{tr("Accesos a las herramientas de tu día a día.")}</p>
          </div>
          <Badge>{tr(role)}</Badge>
        </div>
        <div className="quick-grid">
          {[
            {
              r: "Mi aprendizaje" as Route,
              icon: GraduationCap,
              title: "Mi aprendizaje",
              text: "Tu ruta, a tu ritmo.",
              meta: done + " de 5 módulos",
            },
            {
              r: "Revisión de código" as Route,
              icon: Code2,
              title: "Revisión de código",
              text: "Cada hallazgo, con evidencia.",
              meta:
                scan.status === "completed"
                  ? tr("Última revisión disponible")
                  : tr("Listo para tu primer análisis"),
            },
            {
              r: "Documentos" as Route,
              icon: FileText,
              title: "Biblioteca de equipo",
              text: "Consulta y organiza las referencias del espacio.",
              meta: published.length + " documentos publicados",
            },
          ]
            .filter((item) => allowed(item.r))
            .map((item) => (
              <button
                className="quick-card"
                key={item.r}
                onClick={() => navigate(item.r)}
              >
                <div className="row between">
                  <span className="app-icon pale">
                    <item.icon size={22} />
                  </span>
                  <ChevronRight size={18} />
                </div>
                <h3>{tr(item.title)}</h3>
                <p>{tr(item.text)}</p>
                <div className="quick-meta">{tr(item.meta)}</div>
              </button>
            ))}
        </div>
        <div className="home-bottom">
          <section className="panel">
            <div className="panel-heading">
              <div>
                <h2>{tr("Lo nuevo en tu espacio")}</h2>
                <p>{tr("Conocimiento que sigue evolucionando.")}</p>
              </div>
              <button
                className="inline-link"
                onClick={() => navigate("Documentos")}
              >{" "}{tr("Ver biblioteca")}{" "}</button>
            </div>
            {published.slice(0, 2).map((d) => (
              <button
                className="document-row"
                key={d.id}
                onClick={() => openSource(d)}
              >
                <span className="file-icon">
                  <FileText size={21} />
                </span>
                <div>
                  <strong>{tr(d.title)}</strong>
                  <p>
                    {tr(d.scope)}{" "}{tr("· Actualizado el")}{" "}{d.date}
                  </p>
                </div>
                <Badge>v{d.version}</Badge>
              </button>
            ))}
          </section>
          <section className="tip-panel">
            <span className="eyebrow">
              <ShieldCheck size={16} />{" "}{tr("CONFIANZA POR DISEÑO")}{" "}</span>
            <h3>{tr("Las buenas respuestas muestran de dónde vienen.")}</h3>
            <p>{" "}{tr("NÓDICA muestra fuentes en el asistente y evidencias en los informes de revisión. Las sugerencias requieren criterio humano.")}{" "}</p>
            <button className="inline-link" onClick={() => setModal("about")}>{" "}{tr("Conocer cómo funciona")}{" "}</button>
          </section>
        </div>
      </>
    );
  }
  function renderLearning() {
    return (
      <>
        {titleBlock(
          "Tu incorporación, paso a paso",
          "Conoce cómo trabajamos y prepara tu primera contribución.",
          <Badge tone="info">
            <GraduationCap size={14} />{" "}{tr("Ingeniería")}{" "}</Badge>,
        )}
        {!assigned ? (
          <section className="panel">
            <Empty
              icon={GraduationCap}
              title={tr("Aún no tienes una ruta asignada")}
              action={
                <Button onClick={() => setModal("help")}>{" "}{tr("Consultar con mi responsable")}{" "}</Button>
              }
            >{" "}{tr("Tu responsable te ayudará a encontrar el programa adecuado.")}{" "}</Empty>
          </section>
        ) : (
          <>
            <div className="learning-summary panel">
              <span className="app-icon pale">
                <GraduationCap size={24} />
              </span>
              <div>
                <strong>{tr("Incorporación de ingeniería")}</strong>
                <p>
                  {done === 5
                    ? tr("Ruta completada. Ya puedes repasar tus módulos.")
                    : tr("Tu progreso se guarda en este navegador.")}
                </p>
              </div>
              <div className="learning-progress">
                <div className="row between">
                  <span>{done}{" "}{tr("de 5 completados")}</span>
                  <strong>{done * 20}%</strong>
                </div>
                <progress
                  value={done}
                  max={5}
                  aria-label={tr("Módulos completados")}
                />
              </div>
            </div>
            <div className="learning-layout">
              <section className="panel steps-panel">
                <div className="panel-heading">
                  <h2>{tr("Tu ruta")}</h2>
                  <Badge>43 min</Badge>
                </div>
                {lessons.map((l, i) => (
                  <button
                    key={tr(l.title)}
                    disabled={i > done}
                    className={
                      "lesson-step " + (lesson === i ? "selected" : "")
                    }
                    onClick={() => {
                      setLesson(i);
                      setAnswer(null);
                      setChecked(false);
                    }}
                  >
                    <span
                      className={"step-number " + (i < done ? "complete" : "")}
                    >
                      {i < done ? (
                        <Check size={17} />
                      ) : i > done ? (
                        <LockKeyhole size={15} />
                      ) : (
                        i + 1
                      )}
                    </span>
                    <div>
                      <strong>{tr(l.title)}</strong>
                      <p>
                        {l.time} ·{" "}
                        {i < done
                          ? tr("Completado")
                          : i === done
                            ? tr("En curso")
                            : "Bloqueado"}
                      </p>
                    </div>
                    {lesson === i && <span className="selected-marker" />}
                  </button>
                ))}
                <div className="notice">
                  <CircleHelp size={18} />
                  <p>{tr("La siguiente actividad se habilita cuando completas la anterior. El avance se guarda en este navegador.")}</p>
                </div>
              </section>
              <section className="panel lesson-content">
                <div className="row between">
                  <Badge tone="info">{tr("Módulo")}{" "}{lesson + 1}{" "}{tr("de 5")}</Badge>
                  <span className="supporting">
                    <Clock3 size={14} />
                    {lessons[lesson].time}{" "}{tr("de lectura y práctica")}{" "}</span>
                </div>
                <h2>{tr(lessons[lesson].title)}</h2>
                <p className="lead">{tr(lessons[lesson].description)}</p>
                <div className="lesson-illustration" aria-hidden="true">
                  <div className="ill-code">
                    <span />
                    <span />
                    <span />
                    <span />
                  </div>
                  <span className="ill-spark">
                    <Sparkles size={36} />
                  </span>
                  <div className="ill-check">
                    <Check size={24} />
                  </div>
                </div>
                <h3>{tr("Lo que necesitas saber")}</h3>
                <p className="reading">{tr(lessons[lesson].body)}</p>
                {published.find((d) => d.id === lessons[lesson].source) &&
                  sourceButton(
                    published.find((d) => d.id === lessons[lesson].source)!,
                  )}
                <div className="quiz">
                  <div className="row">
                    <span className="app-icon small pale">
                      <CheckCheck size={18} />
                    </span>
                    <h3>{tr("Comprueba lo aprendido")}</h3>
                  </div>
                  <fieldset disabled={lesson < done}>
                    <legend>{tr(lessons[lesson].question)}</legend>
                    {lessons[lesson].options.map((o, i) => (
                      <label
                        className={
                          "quiz-option " + (answer === i ? "chosen" : "")
                        }
                        key={tr(o)}
                      >
                        <input
                          type="radio"
                          name="quiz"
                          value={i}
                          checked={answer === i}
                          onChange={() => {
                            setAnswer(i);
                            setChecked(false);
                          }}
                        />
                        {tr(o)}
                      </label>
                    ))}
                  </fieldset>
                  {checked && answer !== lessons[lesson].correct && (
                    <div className="notice warning" role="alert">
                      <TriangleAlert size={18} />
                      <p>{tr("Revisa el contenido y vuelve a intentarlo.")}</p>
                    </div>
                  )}
                  {lesson < done ? (
                    <div className="notice success">
                      <CheckCircle2 size={18} />
                      <p>{tr("Actividad verificada y módulo completado.")}</p>
                    </div>
                  ) : (
                    <Button
                      variant="primary"
                      disabled={answer === null}
                      onClick={() => {
                        setChecked(true);
                        if (answer === lessons[lesson].correct) {
                          setDone(done + 1);
                          log("Módulo verificado · " + lessons[lesson].title);
                          notify("¡Módulo completado! Tu avance se guardó.");
                        }
                      }}
                    >
                      <Check size={16} />{" "}{tr("Verificar y completar")}{" "}</Button>
                  )}
                </div>
                <div className="lesson-footer">
                  <span>{tr("¿Necesitas más contexto?")}</span>
                  <Button onClick={() => navigate("Asistente IA")}>
                    <Sparkles size={16} />{" "}{tr("Consultar al mentor")}{" "}</Button>
                  {lesson < done && lesson < 4 && (
                    <Button
                      onClick={() => {
                        setLesson(lesson + 1);
                        setAnswer(null);
                        setChecked(false);
                      }}
                    >{" "}{tr("Siguiente módulo")}{" "}</Button>
                  )}
                </div>
              </section>
            </div>
          </>
        )}
      </>
    );
  }
  function renderAssistant() {
    return (
      <>
        {titleBlock(
          "Una buena pregunta abre caminos.",
          "Consulta procedimientos y orientaciones respaldados por fuentes de referencia.",
          <Badge tone="ai">
            <Sparkles size={14} />{" "}{tr("Asistente empresarial")}{" "}</Badge>,
        )}
        <div className="assistant-layout">
          <aside className="panel conversation-sidebar">
            <Button
              variant="primary"
              onClick={() => {
                setSelectedChat("new");
                setChatInput("");
                notify("Escribe una nueva consulta");
              }}
            >
              <Plus size={17} />{" "}{tr("Nueva consulta")}{" "}</Button>
            <div className="small-heading">{tr("TUS CONVERSACIONES")}</div>
            {recentThreads.length ? (
              recentThreads.map((m) => (
                  <button
                    key={m.id}
                    className={
                      "history-item " + (threadIdFor(m) === selectedChat ? "active" : "")
                    }
                    onClick={() => setSelectedChat(threadIdFor(m))}
                  >
                    <MessageSquare size={16} />
                    <span>{m.question}</span>
                  </button>
                ))
            ) : (
              <p className="muted sidebar-empty">{" "}{tr("Tus consultas aparecerán aquí.")}{" "}</p>
            )}
            <div className="conversation-bottom">
              <div className="notice">
                <LockKeyhole size={17} />
                <p>{" "}{tr("Fuentes sintéticas de referencia. No compartas datos reales.")}{" "}</p>
              </div>
              <button
                className="inline-link"
                onClick={() => {
                  setDraftPreference(preference);
                  setModal("memory");
                }}
              >
                <Settings2 size={15} />{" "}{tr("Preferencias de respuesta")}{" "}</button>
              {messages.length > 0 && (
                <button
                  className="inline-link muted"
                  onClick={() => setModal("clearChat")}
                >{" "}{tr("Eliminar historial local")}{" "}</button>
              )}
            </div>
          </aside>
          <section className="panel chat-panel">
            <div className="chat-top">
              <div className="row">
                <span className="app-icon small mint">
                  <Sparkles size={17} />
                </span>
                <div>
                  <strong>{tr("Mentor NÓDICA")}</strong>
                  <p>{tr("Fuentes de referencia · Learning Core")}</p>
                </div>
              </div>
              <Badge tone="ai">{externalTraining && syntheticConfirmed ? tr("Consulta con IA externa solicitada") : tr("Consulta basada en fuentes")}</Badge>
            </div>
            <div className="chat-messages">
              {!activeMessages.length && !busy ? (
                <div className="chat-welcome">
                  <span className="mentor-orb">
                    <Sparkles size={34} />
                  </span>
                  <h2>{tr("¿Qué quieres descubrir hoy?")}</h2>
                  <p>{" "}{tr("Entiende un proceso, encuentra una política o da el siguiente paso en tu aprendizaje.")}{" "}</p>
                  <div className="prompt-grid">
                    {[
                      { icon: GraduationCap, q: tr("Entender mi ruta de incorporación") },
                      { icon: Code2, q: tr("¿Cómo creo una rama de trabajo?") },
                      { icon: ShieldCheck, q: tr("¿Dónde guardo las credenciales?") },
                    ].map((p) => (
                      <button key={p.q} onClick={() => ask(p.q)}>
                        <p.icon size={19} />
                        <span>{p.q}</span>
                        <Plus size={15} />
                      </button>
                    ))}
                  </div>
                  <p className="chat-disclaimer">{" "}{tr("Los documentos de referencia son sintéticos. La IA externa requiere tu consentimiento y la configuración del servidor.")}{" "}</p>
                </div>
              ) : (
                activeMessages.map((m) => (
                  <article className="chat-exchange" key={m.id}>
                    <div className="user-message">
                      <span>{m.question}</span>
                      <span className="avatar small">AM</span>
                    </div>
                    <div className="ai-message">
                      <span className="app-icon small mint">
                        <Sparkles size={17} />
                      </span>
                      <div>
                        <div className="row">
                          <strong>NÓDICA</strong>
                          <Badge tone={m.error ? "warning" : "neutral"}>
                            {m.error ? tr("No se pudo completar") : m.mode === "llm" ? tr("Respuesta con IA") : m.mode === "blocked_local" ? tr("Consulta restringida") : m.mode ? tr("Respuesta basada en fuentes") : tr("Consulta guardada")}
                          </Badge>
                        </div>
                        <div className="ai-markdown">
                          <Markdown
                            remarkPlugins={[remarkGfm]}
                            skipHtml
                            components={{ img: () => null }}
                          >
                            {m.answer}
                          </Markdown>
                        </div>
                        {m.citations && m.citations.length > 0 && (
                          <div className="citation-wrap">
                            <span className="small-heading">{tr("Fuentes consultadas")}</span>
                            {m.citations.map((citation) => (
                              <div key={citation.id} className="muted">
                                <FileText size={14} /> {tr(citation.title)} · v{citation.version}
                              </div>
                            ))}
                          </div>
                        )}
                        {m.source && (
                          <div className="citation-wrap">
                            <span className="small-heading">{" "}{tr("FUENTE CONSULTADA")}{" "}</span>
                            {sourceButton(m.source)}
                          </div>
                        )}
                        {m.error ? (
                          <div className="row wrap">
                            <Button onClick={() => ask(m.question)}>
                              <RotateCcw size={15} />{" "}{tr("Reintentar")}{" "}</Button>
                          </div>
                        ) : (
                          (!m.source && !m.citations?.length) && (
                            <Button onClick={() => setModal("help")}>{" "}{tr("Consultar con mi responsable")}{" "}</Button>
                          )
                        )}
                      </div>
                    </div>
                  </article>
                ))
              )}
              {busy && (
                <div className="ai-message loading" role="status">
                  <Sparkles size={20} />
                  <div>
                    <strong>{tr("Consultando fuentes autorizadas")}</strong>
                    <p>{tr("Preparando respuesta y consultando fuentes…")}</p>
                  </div>
                </div>
              )}
              <div ref={chatEnd} />
            </div>
            <form
              className="chat-compose"
              onSubmit={(e) => {
                e.preventDefault();
                ask(chatInput);
              }}
            >
              {questionMismatch && (
                <div role="alert" className="question-language-alert">
                  <span>{language === "en"
                    ? "Your question appears to be in Spanish. Switch to Spanish to send it."
                    : "La pregunta parece estar en inglés. Cambia a inglés para enviarla."}</span>
                  <button type="button" onClick={() => { setLanguage(questionMismatch); setQuestionMismatch(null); }}>
                    {language === "en" ? "Switch to Spanish" : "Cambiar a inglés"}
                  </button>
                </div>
              )}
              <label className="sr-only" htmlFor="chat-question">{" "}{tr("Tu consulta al mentor")}{" "}</label>
              <textarea
                id="chat-question"
                placeholder={tr("Pregunta sobre el conocimiento de tu equipo…")}
                value={chatInput}
                onChange={(e) => { setChatInput(e.target.value); setQuestionMismatch(null); }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    ask(chatInput);
                  }
                }}
                rows={2}
                disabled={busy}
              />
              <div className="consent-options">
                <label><input type="checkbox" checked={syntheticConfirmed} onChange={(event) => setSyntheticConfirmed(event.target.checked)}/>{" "}{tr("Solo datos totalmente sintéticos")}</label>
                <label><input type="checkbox" checked={externalTraining} onChange={(event) => setExternalTraining(event.target.checked)}/>{" "}{tr("Permitir LLM externo para esta conversación")}</label>
              </div>
              {externalTraining && !syntheticConfirmed && <p className="supporting">{tr("Para autorizar salida externa debes confirmar que la pregunta y las fuentes sean completamente sintéticas.")}</p>}
              <div className="compose-bottom">
                <span>
                  <LockKeyhole size={13} />{" "}{tr("Entorno de evaluación · Fuentes de referencia")}{" "}</span>
                {busy ? (
                  <Button onClick={cancelAsk}>{tr("Cancelar")}</Button>
                ) : (
                  <Button
                    variant="primary"
                    type="submit"
                    disabled={!chatInput.trim()}
                    aria-label={tr("Enviar consulta")}
                  >
                    <Send size={17} />
                  </Button>
                )}
              </div>
            </form>
            <p className="chat-note">{" "}{tr("Verifica las fuentes antes de tomar una decisión. NÓDICA puede abstenerse si falta información.")}{" "}</p>
          </section>
        </div>
      </>
    );
  }
  function renderReview() {
    return (
      <>
        {titleBlock(
          "Código claro. Decisiones informadas.",
          "Explora el código y entiende la evidencia antes de decidir.",
          <div className="row wrap">
            <label className="btn secondary upload-label">
              <Upload size={16} />{" "}{tr("Cargar archivo")}{" "}<input
                type="file"
                accept=".py,.ts,.tsx,.js,.jsx,.java,.go,.json,.yml,.yaml"
                onChange={(e) => {
                  uploadCode(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
            </label>
            <Button
              variant="primary"
              disabled={scan.status === "running"}
              onClick={runScan}
            >
              <Play size={16} />
              {scan.status === "completed"
                ? tr("Nueva revisión")
                : tr("Iniciar revisión")}
            </Button>
          </div>,
        )}
        <div className="review-toolbar panel">
          <div className="row wrap">
            <span className="repo-icon">
              <Folder size={18} />
            </span>
            <strong>metrics</strong>
            <Badge>{tr("Archivos de referencia")}</Badge>
            <span className="divider" />
            <span className="supporting">
              {Object.keys(files).length}{" "}{tr("archivos locales")}{" "}</span>
          </div>
          <span className="supporting">
            <LockKeyhole size={14} />
            {company}
          </span>
        </div>
        <div className="notice info" style={{ marginBottom: 12 }}>
          <ShieldCheck size={18}/>
          <p>{tr("Análisis estático y, si se autoriza, revisión asistida por IA. No se ejecuta el código.")}</p>
        </div>
        <div className="consent-options review-consent-options">
          <label><input type="checkbox" checked={syntheticConfirmed} onChange={(event) => setSyntheticConfirmed(event.target.checked)}/>{" "}{tr("Confirmo que solo usaré contenido sintético autorizado")}</label>
          <label><input type="checkbox" checked={externalReview} onChange={(event) => setExternalReview(event.target.checked)}/>{" "}{tr("Solicitar auditores con LLM externo (si está configurado)")}</label>
        </div>
        {scan.status === "running" && (
          <div className="panel scan-progress" role="status">
            <div className="row between"><strong>{tr("Analizando código…")}</strong><Button onClick={cancelScan}>{tr("Cancelar")}</Button></div>
            <p>{tr("Se está analizando el archivo. Si autorizaste la IA externa, el servidor también puede consultar auditores especializados.")}</p>
          </div>
        )}
        {scan.status === "error" && (
          <div className="notice warning" role="alert">
            <TriangleAlert size={20}/>
            <div><strong>{tr("Revisión no completada")}</strong><p>{scan.errorMessage || tr("No pudimos obtener un informe de FastAPI.")}</p><Button onClick={runScan}>{tr("Reintentar")}</Button></div>
          </div>
        )}
        {scan.status === "completed" && (
          <div className="review-result-strip">
            <div className="row">
              <CheckCircle2 size={19} />
              <strong>{tr("Análisis completado")}</strong>
            </div>
            <span>
              {scan.report?.findings.length ?? 0}{" "}{tr("hallazgos por revisar · Modo:")}{" "}{scan.report?.mode === "council" ? tr("Consejo de agentes") : scan.report?.mode === "static_only" ? tr("Análisis estático") : scan.report?.mode ?? "Desconocido"}
              · {(scan.duration / 1000).toFixed(1)}{" "}{tr("s observados")}{" "}</span>
            <button
              className="inline-link"
              onClick={() => navigate("Reporte técnico")}
            >{" "}{tr("Ver reporte")}{" "}</button>
          </div>
        )}
        <div
          className={
            "code-layout " +
            (findingOpen && scan.status === "completed" && scan.finding
              ? "with-inspector"
              : "")
          }
        >
          <aside className="panel explorer">
            <div className="panel-heading">
              <span className="small-heading">{tr("EXPLORADOR")}</span>
              <ListFilter size={16} />
            </div>
            <div className="tree-root">
              <ChevronDown size={14} />
              <Folder size={16} />
              metrics
            </div>
            {Object.keys(files).map((f) => (
              <button
                key={f}
                className={"file-tree " + (file === f ? "selected" : "")}
                onClick={() => setFile(f)}
              >
                <FileCode2 size={15} />
                <span>{f}</span>
                {scan.report && f === scan.file && scan.report.findings.length > 0 && (
                  <span className="finding-count">{scan.report.findings.length}</span>
                )}
              </button>
            ))}
          </aside>
          <section className="panel code-panel">
            <div className="editor-tabs">
              <span>
                <FileCode2 size={16} />
                {file.split("/").pop()}
              </span>
              <Badge>{tr("Solo lectura")}</Badge>
            </div>
            <div className="code-breadcrumb">
              {file.split("/").map((part, i) => (
                <span key={i}>
                  {i > 0 && <ChevronRight size={12} />} {part}
                </span>
              ))}
            </div>
            <Suspense
              fallback={
                <div className="loading">{tr("Cargando editor de código…")}</div>
              }
            >
              <CodeEditor
                path={file}
                value={files[file] || ""}
                onMount={(ed) => {
                  editorRef.current = ed;
                }}
              />
            </Suspense>
            <div className="editor-status">
              <span>
                {file.endsWith(".ts") ? "TypeScript" : "Texto"} · UTF-8
              </span>
              <span>{tr("Contenido local ·")}{" "}{company}</span>
            </div>
            {scan.status === "completed" && scan.finding && !findingOpen && (
              <Button onClick={() => setFindingOpen(true)}>{" "}{tr("Mostrar evidencias")}{" "}</Button>
            )}
          </section>
          {findingOpen && scan.status === "completed" && scan.finding && (
            <aside className="panel finding-inspector">
              <div className="panel-heading">
                <h2>{tr("Evidencias")}</h2>
                <button
                  className="icon-btn"
                  aria-label={tr("Plegar evidencias")}
                  onClick={() => setFindingOpen(false)}
                >
                  <PanelRightClose size={18} />
                </button>
              </div>
              <div className="tabs compact">
                {["Hallazgo", "Trazas"].map((t) => (
                  <button
                    key={t}
                    className={reviewTab === t ? "active" : ""}
                    onClick={() => setReviewTab(t)}
                  >
                    {tr(t)}
                  </button>
                ))}
              </div>
              {reviewTab === "Hallazgo" ? (
                evidence()
              ) : (
                <>
                  <div className="notice info">
                    <Activity size={18} />
                    <p>{tr("Estas trazas proceden del estado del backend; no son razonamientos privados de modelos.")}</p>
                  </div>
                  <div className="trace">
                    {(scan.report?.agent_reports || []).map((agent) => (
                      <div key={agent.role}>{agent.status === "failed" ? <TriangleAlert size={17}/> : <Activity size={17}/>}<section><strong>{tr(agentLabel(agent.role))}: {tr(agentLabel(agent.status))}</strong><p>{agent.model || tr("No se consultó un modelo")}{agent.error_code && <span role="alert">{" "}{tr("· Error:")}{" "}{agent.error_code}</span>}</p></section></div>
                    ))}
                  </div>
                </>
              )}
              <Button
                variant="primary"
                onClick={() => navigate("Reporte técnico")}
              >{" "}{tr("Abrir reporte técnico")}{" "}</Button>
            </aside>
          )}
        </div>
        <div className="notice">
          <ShieldCheck size={18} />
          <p>{" "}{tr("Hallazgos orientativos. Requieren validación humana; no se ejecutó el código.")}{" "}</p>
        </div>
      </>
    );
  }
  function renderDocuments() {
    const list = visibleDocs.filter(
      (d) =>
        (docFilter === "Todos" || d.status === docFilter) &&
        d.title.toLowerCase().includes(docQuery.toLowerCase()),
    );
    return (
      <>
        {titleBlock(
          "El conocimiento, en su lugar.",
          "Organiza documentos del espacio con estado, responsable y versión. Los cambios se guardan localmente.",
          canManage ? (
            <Button
              variant="primary"
              onClick={() => {
                setModal("upload");
                setDocDraft(null);
                setUploadState("");
              }}
            >
              <Plus size={17} />{" "}{tr("Subir documento")}{" "}</Button>
          ) : (
            <Badge>
              <LockKeyhole size={14} />{" "}{tr("Biblioteca del espacio")}{" "}</Badge>
          ),
        )}
        <div className="stat-grid three">
          <div className="stat-card">
            <span className="app-icon pale">
              <FileText size={22} />
            </span>
            <div>
              <strong>{published.length}</strong>
              <p>{tr("Documentos publicados")}</p>
            </div>
          </div>
          <div className="stat-card">
            <span className="app-icon mint">
              <ShieldCheck size={22} />
            </span>
            <div>
              <strong>{new Set(visibleDocs.map((d) => d.owner)).size}</strong>
              <p>{tr("Responsables de contenido")}</p>
            </div>
          </div>
          <div className="stat-card">
            <span className="app-icon lilac">
              <History size={22} />
            </span>
            <div>
              <strong>
                {canManage
                  ? docs.filter((d) => d.status === "Borrador").length
                  : tr("Solo vigentes")}
              </strong>
              <p>
                {canManage ? tr("Borradores por revisar") : tr("Documentos disponibles")}
              </p>
            </div>
          </div>
        </div>
        <section className="panel">
          <div className="library-toolbar">
            <div className="tabs">
              {(canManage
                ? ["Todos", "Publicado", "Borrador", "Archivado"]
                : ["Todos", "Publicado"]
              ).map((t) => (
                <button
                  key={t}
                  className={docFilter === t ? "active" : ""}
                  onClick={() => setDocFilter(t)}
                >
                  {t === "Publicado"
                    ? tr("Publicados")
                    : t === "Borrador"
                      ? tr("Borradores")
                      : t === "Archivado"
                        ? tr("Archivados")
                        : tr(t)}
                </button>
              ))}
            </div>
            <div className="input-with-icon">
              <Search size={17} />
              <input
                aria-label={tr("Buscar documentos")}
                placeholder={tr("Buscar documento…")}
                value={docQuery}
                onChange={(e) => setDocQuery(e.target.value)}
              />
            </div>
          </div>
          {list.length ? (
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>{tr("Documento")}</th>
                    <th>{tr("Estado")}</th>
                    <th>{tr("Ámbito y clasificación")}</th>
                    <th>{tr("Responsable")}</th>
                    <th>{tr("Última revisión")}</th>
                    <th>
                      <span className="sr-only">{tr("Acciones")}</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {list.map((d) => (
                    <tr key={d.id}>
                      <td>
                        <button
                          className="table-doc"
                          onClick={() => openSource(d)}
                        >
                          <span className="file-icon">
                            <FileText size={21} />
                          </span>
                          <span>
                            <strong>{tr(d.title)}</strong>
                            <small>
                              {company} · v{d.version}
                            </small>
                          </span>
                        </button>
                      </td>
                      <td>
                        <Badge
                          tone={
                            d.status === "Publicado"
                              ? "success"
                              : d.status === "Borrador"
                                ? "warning"
                                : "neutral"
                          }
                        >
                          {tr(d.status)}
                        </Badge>
                      </td>
                      <td>
                        <strong className="cell-normal">{tr(d.scope)}</strong>
                        <small>{tr(d.classification)}</small>
                      </td>
                      <td>{d.owner}</td>
                      <td>{d.date}</td>
                      <td>
                        <button
                          className="icon-btn"
                          aria-label={"Ver " + d.title}
                          onClick={() => openSource(d)}
                        >
                          <ChevronRight size={17} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <Empty
              icon={Search}
              title={tr("No encontramos documentos")}
              action={
                <Button
                  onClick={() => {
                    setDocQuery("");
                    setDocFilter("Todos");
                  }}
                >{" "}{tr("Limpiar filtros")}{" "}</Button>
              }
            >{" "}{tr("Prueba otro término o consulta con el responsable del contenido.")}{" "}</Empty>
          )}
          <div className="table-footer">
            <span>
              {list.length}{" "}{tr("documentos ·")}{" "}{company}
            </span>
            <span>
              <LockKeyhole size={13} />{" "}{tr("Biblioteca del espacio")}{" "}</span>
          </div>
        </section>
        <div className="notice info">
          <Lightbulb size={18} />
          <p>{" "}{tr("Esta biblioteca se administra en el navegador. Publicar aquí no actualiza automáticamente las fuentes consultadas por Learning Core.")}{" "}</p>
        </div>
      </>
    );
  }
  function renderReport() {
    return (
      <>
        {titleBlock(
          "Hallazgos y evidencias para revisión.",
          "Revisa las evidencias del análisis antes de registrar una decisión.",
          <div className="row wrap">
            <Button
              disabled={scan.status !== "completed"}
              onClick={exportReport}
            >
              <Download size={16} />{" "}{tr("Exportar JSON")}{" "}</Button>
            <Button
              disabled={scan.status !== "completed"}
              onClick={() => window.print()}
            >
              <FileText size={16} />{" "}{tr("Imprimir / PDF")}{" "}</Button>
          </div>,
        )}
        {scan.status !== "completed" ? (
          <section className="panel">
            <Empty
              icon={Code2}
              title={tr("Todavía no hay una revisión completada")}
              action={
                <Button
                  variant="primary"
                  onClick={() => navigate("Revisión de código")}
                >{" "}{tr("Ir a revisión de código")}{" "}</Button>
              }
            >{" "}{tr("Inicia una revisión de código para consultar posibles hallazgos y sus evidencias. No se ejecutará el archivo.")}{" "}</Empty>
          </section>
        ) : (
          <>
            <div className="stat-grid three">
              <div className="stat-card">
                <span className="app-icon pale">
                  <FileCode2 size={22} />
                </span>
                <div>
                  <strong>{scan.report?.scanned_files ?? 0}</strong>
                  <p>{tr("Archivos analizados")}</p>
                </div>
              </div>
              <div className="stat-card">
                <span className="app-icon amber">
                  <TriangleAlert size={22} />
                </span>
                <div>
                  <strong>{scan.report?.findings.length ?? 0}</strong>
                  <p>{tr("Hallazgos por verificar")}</p>
                </div>
              </div>
              <div className="stat-card">
                <span className="app-icon mint">
                  <Clock3 size={22} />
                </span>
                <div>
                  <strong>{(scan.duration / 1000).toFixed(1)} s</strong>
                  <p>{tr("Duración del análisis")}</p>
                </div>
              </div>
            </div>
            {scan.finding ? (
              <div className="report-layout">
                <section className="panel">
                  <div className="panel-heading">
                    <h2>{tr("Detalle del hallazgo")}</h2>
                    <Badge>{tr("HALLAZGO")}</Badge>
                  </div>
                  {evidence()}
                </section>
                <section className="panel">
                  <div className="panel-heading">
                    <h2>{tr("Revisión humana")}</h2>
                    <span className="app-icon small pale">
                      <Users size={18} />
                    </span>
                  </div>
                  <p>{" "}{tr("La decisión final pertenece al equipo. Registra el responsable y el motivo para conservar el contexto.")}{" "}</p>
                  <label>{" "}{tr("Responsable")}{" "}<select
                      disabled={!canDecide}
                      value={owner}
                      onChange={(e) => setOwner(e.target.value)}
                    >
                      {users.map((u) => (
                        <option key={u.email}>{u.name}</option>
                      ))}
                    </select>
                  </label>
                  {canDecide ? (
                    <>
                      <label>{" "}{tr("Motivo de la decisión")}{" "}<textarea
                          value={reason}
                          onChange={(e) => setReason(e.target.value)}
                          placeholder={tr("Describe qué verificaste y por qué tomas esta decisión…")}
                          rows={4}
                        />
                      </label>
                      <div className="row wrap">
                        <Button
                          variant="primary"
                          disabled={!reason.trim()}
                          onClick={() =>
                            decide("Confirmado por revisión humana")
                          }
                        >
                          <Check size={16} />{" "}{tr("Confirmar")}{" "}</Button>
                        <Button
                          disabled={!reason.trim()}
                          onClick={() => decide("Falso positivo")}
                        >
                          <XCircle size={16} />{" "}{tr("Descartar")}{" "}</Button>
                      </div>
                      <p className="supporting top-gap">{" "}{tr("Confirmar por revisión humana no equivale a confirmar por una prueba ejecutada.")}{" "}</p>
                    </>
                  ) : (
                    <div className="notice">
                      <LockKeyhole size={17} />
                      <p>{" "}{tr("Solo el líder técnico o administrador puede registrar una decisión.")}{" "}</p>
                    </div>
                  )}
                  <div className="rule" />
                  <h3>{tr("Historial de decisiones")}</h3>
                  {auditList()}
                </section>
              </div>
            ) : (
              <section className="panel">
                <Empty
                  icon={CheckCircle2}
                  title={tr("Sin hallazgos detectados por las reglas locales")}
                >{" "}{tr("FastAPI no devolvió hallazgos para este fragmento. Esto no certifica que el código esté libre de problemas.")}{" "}</Empty>
              </section>
            )}
          </>
        )}
      </>
    );
  }
  function renderAdmin() {
    return (
      <>
        {titleBlock(
          "Un espacio que trabaja a tu manera.",
          "Gestiona el conocimiento, las personas y las reglas de " +
            company +
            ".",
          <Badge>
            <ShieldCheck size={14} />{" "}{tr("Administrador")}{" "}</Badge>,
        )}
        <div className="tabs admin-tabs">
          {[
            "General",
            "Personas",
            "Rutas",
            "Políticas",
            "Inteligencia empresarial",
            "Actividad",
          ].map((t) => (
            <button
              key={t}
              className={adminTab === t ? "active" : ""}
              onClick={() => setAdminTab(t)}
            >
              {tr(t)}
            </button>
          ))}
        </div>
        {adminTab === "General" && (
          <div className="admin-layout">
            <section className="panel">
              <div className="panel-heading">
                <h2>{tr("Identidad de la empresa")}</h2>
                <Building2 size={20} />
              </div>
              <div className="company-preview">
                <span className="org-logo large">{company[0]}</span>
                <div>
                  <strong>{company}</strong>
                  <p>{tr("Configuración del espacio de referencia")}</p>
                </div>
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (draftCompany.trim()) {
                    setCompany(draftCompany.trim());
                    log("Identidad de empresa actualizada");
                    notify("Nombre actualizado en la interfaz");
                  }
                }}
              >
                <label>{" "}{tr("Nombre de la organización")}{" "}<input
                    required
                    maxLength={60}
                    value={draftCompany}
                    onChange={(e) => setDraftCompany(e.target.value)}
                  />
                </label>
                <label>{" "}{tr("Equipo principal")}{" "}<input value="Ingeniería" readOnly />
                </label>
                <div className="notice">
                  <LockKeyhole size={17} />
                  <p>{" "}{tr("El nombre se actualiza solo en esta interfaz. No modifica la organización ni los permisos del servidor.")}{" "}</p>
                </div>
                <Button type="submit" variant="primary">{" "}{tr("Guardar cambios")}{" "}</Button>
              </form>
            </section>
            <section className="panel">
              <div className="panel-heading">
                <h2>{tr("Resumen del espacio")}</h2>
                <Layers3 size={20} />
              </div>
              <div className="summary-rows">
                <div>
                  <span>{tr("Personas")}</span>
                  <strong>{users.length}</strong>
                </div>
                <div>
                  <span>{tr("Documentos publicados")}</span>
                  <strong>{published.length}</strong>
                </div>
                <div>
                  <span>{tr("Ruta de incorporación")}</span>
                  <Badge tone={assigned ? "success" : "neutral"}>
                    {assigned ? "Asignada" : tr("Sin asignar")}
                  </Badge>
                </div>
                <div>
                  <span>{tr("Almacenamiento en este dispositivo")}</span>
                  <strong>{tr("Este navegador")}</strong>
                </div>
              </div>
              <h3 className="top-gap">{tr("Recorrido de bienvenida")}</h3>
              <p>{tr("Comprueba cómo llega una nueva persona a su primer módulo.")}</p>
              <Button onClick={() => navigate("Invitación")}>
                <ExternalLink size={16} />{" "}{tr("Abrir invitación de ejemplo")}{" "}</Button>
            </section>
          </div>
        )}
        {adminTab === "Personas" && (
          <section className="panel">
            <div className="panel-heading">
              <div>
                <h2>{tr("Personas y permisos")}</h2>
                <p>{tr("Administra las personas y roles visibles en este navegador.")}</p>
              </div>
              <Button variant="primary" onClick={() => setModal("invite")}>
                <Plus size={16} />{" "}{tr("Registrar persona")}{" "}</Button>
            </div>
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>{tr("Persona")}</th>
                    <th>{tr("Rol")}</th>
                    <th>{tr("Estado")}</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.email}>
                      <td>
                        <div className="row">
                          <span className="avatar">
                            {u.name
                              .split(" ")
                              .map((x) => x[0])
                              .join("")
                              .slice(0, 2)}
                          </span>
                          <div>
                            <strong>{u.name}</strong>
                            <small>{u.email}</small>
                          </div>
                        </div>
                      </td>
                      <td>
                        <select
                          aria-label={"Rol de " + u.name}
                          value={tr(u.role)}
                          onChange={(e) => {
                            setUsers((prev) =>
                              prev.map((x) =>
                                x.email === u.email
                                  ? { ...x, role: e.target.value as Role }
                                  : x,
                              ),
                            );
                            log("Rol actualizado · " + u.name);
                          }}
                        >
                          {roles.map((r) => (
                            <option key={r} value={r}>{tr(r)}</option>
                          ))}
                        </select>
                      </td>
                      <td>
                        <Badge
                          tone={u.status === "Activo" ? "success" : "info"}
                        >
                          {tr(u.status)}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="notice">
              <Users size={18} />
              <p>{" "}{tr("Las personas y sus roles se registran solo en este navegador. No se envían invitaciones ni se conceden permisos en el servidor.")}{" "}</p>
            </div>
          </section>
        )}
        {adminTab === "Rutas" && (
          <section className="panel">
            <div className="panel-heading">
              <div>
                <h2>{tr("Ruta de incorporación")}</h2>
                <p>{tr("Ingeniería · 5 módulos · avance local")}</p>
              </div>
              <Badge tone={assigned ? "success" : "neutral"}>
                {assigned ? "Asignada a Ana" : tr("Sin asignar")}
              </Badge>
            </div>
            {lessons.map((l, i) => (
              <div className="route-admin-row" key={tr(l.title)}>
                <span className="step-number">{i + 1}</span>
                <div>
                  <strong>{tr(l.title)}</strong>
                  <p>{l.description}</p>
                </div>
                <Badge>{l.time}</Badge>
              </div>
            ))}
            <div className="row wrap top-gap">
              <Button
                variant="primary"
                onClick={() => {
                  setAssigned(!assigned);
                  log(
                    assigned ? "Ruta retirada de Ana" : "Ruta asignada a Ana",
                  );
                  notify(assigned ? "Ruta retirada" : tr("Ruta asignada"));
                }}
              >
                {assigned ? tr("Retirar asignación") : tr("Asignar a Ana")}
              </Button>
              <Button onClick={() => navigate("Mi aprendizaje")}>{" "}{tr("Vista del colaborador")}{" "}</Button>
            </div>
          </section>
        )}
        {adminTab === "Políticas" && (
          <div className="admin-layout">
            <section className="panel">
              <div className="panel-heading">
                <h2>{tr("Política de ingeniería")}</h2>
                <Badge>
                  v{docs.find((d) => d.id === "engineering")?.version}
                </Badge>
              </div>
              <p>{" "}{tr("Revisa el contenido y publica una versión con un registro de cambios.")}{" "}</p>
              <label>{" "}{tr("Contenido autorizado")}{" "}<textarea
                  rows={8}
                  value={policyDraft}
                  onChange={(e) => setPolicyDraft(e.target.value)}
                />
              </label>
              <label>{" "}{tr("Qué cambió")}{" "}<input
                  value={changeNote}
                  onChange={(e) => setChangeNote(e.target.value)}
                  placeholder={tr("Describe el cambio de esta versión")}
                />
              </label>
              <div className="row wrap">
                <Button
                  onClick={() => {
                    log("Borrador de política guardado");
                    notify("Borrador guardado en este navegador");
                  }}
                >{" "}{tr("Guardar borrador")}{" "}</Button>
                <Button
                  variant="primary"
                  disabled={!policyDraft.trim() || !changeNote.trim()}
                  onClick={() => {
                    setDocs((prev) =>
                      prev.map((d) =>
                        d.id === "engineering"
                          ? {
                              ...d,
                              body: policyDraft,
                              version: (Number(d.version) + 0.1).toFixed(1),
                              changes: changeNote,
                              date: "20 nov 2026",
                              status: "Publicado",
                            }
                          : d,
                      ),
                    );
                    log("Nueva versión de guía publicada · " + changeNote);
                    setChangeNote("");
                    notify(
                      "Versión publicada en la biblioteca local. Las fuentes del asistente no se actualizan automáticamente.",
                    );
                  }}
                >{" "}{tr("Publicar versión")}{" "}</Button>
              </div>
            </section>
            <section className="panel">
              <h2>{tr("Reglas del espacio")}</h2>
              <div className="summary-rows">
                <div>
                  <span>{tr("Revisión humana")}</span>
                  <Badge tone="success">{tr("Obligatoria")}</Badge>
                </div>
                <div>
                  <span>{tr("Fuentes de Learning Core")}</span>
                  <strong>{tr("Gestionadas por el servidor")}</strong>
                </div>
                <div>
                  <span>{tr("Correcciones automáticas")}</span>
                  <strong>{tr("Desactivadas")}</strong>
                </div>
                <div>
                  <span>{tr("Credenciales en documentos")}</span>
                  <strong>{tr("Rechazadas por regla local")}</strong>
                </div>
              </div>
              <div className="notice info">
                <ShieldCheck size={18} />
                <p>{" "}{tr("Estas opciones describen el comportamiento previsto. Los cambios locales de políticas no modifican las reglas del backend.")}{" "}</p>
              </div>
            </section>
          </div>
        )}
        {adminTab === "Inteligencia empresarial" && (
          <>
            <div className="notice info"><Sparkles size={19}/><p>{tr("Estado de los servicios de IA. Consulta la disponibilidad y configuración informadas por el servidor.")}</p></div>
            <section className="panel">
              <div className="panel-heading"><h2>{tr("Estado de los servicios de IA")}</h2><Badge tone={agentStatus ? "success" : "warning"}>{agentStatus ? tr("Datos recibidos") : tr("Estado no disponible")}</Badge></div>
              <details className="details"><summary>{tr("Información técnica")}</summary><p>{tr("Consulta:")}{" "}<code>/api/v1/agents/status</code>{tr(". Las credenciales se configuran en el servidor.")}</p>{agentStatus && <p>{tr("Ámbito:")}{" "}<code>{agentStatus.company_scope}</code>{" "}{tr("· Autenticación:")}{" "}<code>{agentStatus.auth_mode}</code></p>}</details>
              {agentStatusError && <p role="alert">{agentStatusError}</p>}
              {agentStatus ? (
                <>
                  <div className="summary-rows">
                    <div><span>{tr("Comunicación con el servidor")}</span><strong>{tr("Disponible")}</strong></div>
                    <div><span>{tr("LLM externo habilitado")}</span><strong>{agentStatus.external_llm_enabled ? tr("Sí (requiere consentimiento por solicitud)") : "No"}</strong></div>
                    <div><span>{tr("Escáner estático")}</span><strong>{agentStatus.static_scanner ? tr("Disponible") : tr("No disponible")}</strong></div>
                    <div><span>{tr("RAG semántico")}</span><strong>{agentStatus.semantic_rag ? tr("Disponible") : tr("No implementado")}</strong></div>
                  </div>
                  <div className="agent-grid">
                    {Object.entries(agentStatus.models).map(([roleName, model]) => (
                      <div key={roleName}><span className="app-icon small pale"><Sparkles size={16}/></span>
                        <strong>{tr(agentLabel(roleName))}</strong><Badge tone={model.configured ? "success" : "neutral"}>{model.configured ? `${tr("Configurado:")} ${model.provider}` : tr("No configurado")}</Badge>
                      </div>
                    ))}
                  </div>
                </>
              ) : <p>{tr("No fue posible obtener el estado del servidor. Comprueba que el servicio esté iniciado y vuelve a intentarlo.")}</p>}
              <div className="row wrap top-gap">
                <Button onClick={() => {
                  setAgentStatusError("");
                  getAgentsStatus(undefined, language).then(setAgentStatus).catch((err: unknown) => setAgentStatusError(err instanceof Error ? err.message : tr("No se pudo consultar la API")));
                }}><RotateCcw size={16}/>{" "}{tr("Actualizar estado")}</Button>
                <Button onClick={() => navigate("Asistente IA")}><MessageSquare size={16}/>{" "}{tr("Abrir Learning Core")}</Button>
                <Button onClick={() => navigate("Revisión de código")}><Code2 size={16}/>{" "}{tr("Abrir Code Core")}</Button>
              </div>
            </section>
            <div className="notice" style={{ marginTop: 16 }}><LockKeyhole size={18}/><p>{tr("Las credenciales se gestionan en el servidor. El contenido creado en otras secciones permanece en este navegador. No envíes código confidencial ni documentos reales al proveedor externo.")}</p></div>
          </>
        )}
        {adminTab === "Actividad" && (
          <section className="panel">
            <div className="panel-heading">
              <div>
                <h2>{tr("Actividad de este espacio local")}</h2>
                <p>{tr("Registro local de publicaciones, módulos y decisiones.")}</p>
              </div>
              <Badge>{audit.length}{" "}{tr("eventos")}</Badge>
            </div>
            {auditList()}
          </section>
        )}
      </>
    );
  }
  function renderInvitation() {
    return (
      <div className="invitation-wrap">
        <section className="panel invitation">
          <span className="brand-symbol">
            <Layers3 size={30} />
          </span>
          <Badge tone="ai">{tr("VISTA PREVIA DE INCORPORACIÓN")}</Badge>
          <h1>{tr("Tu próximo capítulo comienza en")}{" "}{company}.</h1>
          <p>{" "}{tr("Lucía Fernández te invita a conocer el equipo y preparar tu primera contribución.")}{" "}</p>
          <div className="invitation-summary">
            <div>
              <GraduationCap size={20} />
              <span>{tr("Incorporación de ingeniería")}</span>
            </div>
            <div>
              <Clock3 size={20} />
              <span>{tr("5 módulos · 43 minutos · A tu ritmo")}</span>
            </div>
            <div>
              <Sparkles size={20} />
              <span>{tr("Un mentor con fuentes de tu empresa")}</span>
            </div>
          </div>
          <Button
            variant="primary"
            onClick={() => {
              setRole("Colaborador");
              setDone(0);
              setLesson(0);
              setAssigned(true);
              log("Recorrido local de incorporación iniciado");
              navigate("Mi aprendizaje");
            }}
          >{" "}{tr("Iniciar recorrido")}{" "}</Button>
          <p className="supporting">{" "}{tr("Este recorrido restablece el avance de aprendizaje guardado en este navegador.")}{" "}</p>
        </section>
      </div>
    );
  }
  return (
    <div className="app-shell" translate="no" lang={language}>
      <a
        className="skip-link"
        href="#main"
        onClick={(e) => {
          e.preventDefault();
          mainRef.current?.focus();
        }}
      >{" "}{tr("Ir al contenido")}{" "}</a>
      {mobile && (
        <button
          tabIndex={-1}
          className="sidebar-scrim"
          aria-label={tr("Cerrar navegación")}
          onClick={() => setMobile(false)}
        />
      )}
      <aside
        ref={sidebarRef}
        className={"sidebar " + (mobile ? "open" : "")}
        aria-label={tr("Barra lateral")}
      >
        <a
          href="#Inicio"
          className="brand"
          onClick={(e) => {
            e.preventDefault();
            navigate("Inicio");
          }}
        >
          <span className="brand-symbol">
            <Layers3 size={24} />
          </span>
          NÓDICA<span className="brand-dot">.</span>
        </a>
        <button
          className="workspace-switcher"
          onClick={() => setModal("workspace")}
        >
          <span className="org-logo">{company[0]}</span>
          <span>
            <strong>{company}</strong>
            <small>{tr("Espacio de trabajo")}</small>
          </span>
          <ChevronDown size={15} />
        </button>
        <span className="nav-label">{tr("PLATAFORMA")}</span>
        <nav aria-label={tr("Navegación principal")}>
          {routes.filter(allowed).map((r) => {
            const Icon = routeIcons[routes.indexOf(r)];
            return (
              <a
                key={r}
                href={"#" + encodeURIComponent(r)}
                className={
                  route === r ||
                  (route === "Reporte técnico" && r === "Revisión de código")
                    ? "active"
                    : ""
                }
                aria-current={route === r ? "page" : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(r);
                }}
              >
                <Icon size={19} />
                <span>{tr(r)}</span>
                {r === "Mi aprendizaje" && (
                  <span className="nav-count">{done}/5</span>
                )}
              </a>
            );
          })}
        </nav>
        <div className="sidebar-note">
          <span className="mini-spark">
            <Sparkles size={17} />
          </span>
          <strong>{tr("Conocimiento que conecta.")}</strong>
          <p>{tr("Aprende, consulta y construye con el contexto de tu equipo.")}</p>
        </div>
        <div className="sidebar-bottom">
          <button onClick={() => setModal("help")}>
            <CircleHelp size={18} />{" "}{tr("Ayuda y recursos")}{" "}<ExternalLink size={13} />
          </button>
          <div className="demo-label">
            <span className="status-dot" />{" "}{tr("Datos de referencia")}{" "}</div>
        </div>
        <button className="sidebar-profile" onClick={() => setModal("profile")}>
          <span className="avatar">AM</span>
          <span>
            <strong>Ana Martínez</strong>
            <small>{tr(role)}</small>
          </span>
          <MoreHorizontal size={19} />
        </button>
      </aside>
      <div className="workspace" inert={mobile}>
        <header className="topbar">
          <div className="row">
            <button
              className="icon-btn menu-toggle"
              aria-label={tr("Abrir navegación")}
              aria-expanded={mobile}
              onClick={() => setMobile(!mobile)}
            >
              <Menu size={21} />
            </button>
            <span className="top-org">{company}</span>
            <ChevronRight size={14} />
            <strong>{tr(route)}</strong>
          </div>
          <div className="row top-actions">
            <select
              className="locale-switch"
              aria-label={language === "es" ? "Idioma de la interfaz" : "Interface language"}
              title={language === "es" ? "Cambiar idioma" : "Switch language"}
              value={language}
              onChange={(event) => { setLanguage(event.target.value as Language); setQuestionMismatch(null); }}
            >
              <option value="es">ES</option>
              <option value="en">EN</option>
            </select>
            <button
              aria-label={tr("Buscar en tu espacio")}
              className="global-search"
              onClick={() => {
                setModal("search");
                setQuery("");
              }}
            >
              <Search size={16} />
              <span>{tr("Buscar en tu espacio")}</span>
              <kbd>Ctrl K</kbd>
            </button>
            <button
              className="icon-btn notification-btn"
              aria-label={tr("Avisos")}
              onClick={() => setModal("notifications")}
            >
              <Bell size={19} />
              <i />
            </button>
            <span className="top-divider" />
            <button
              className="avatar"
              aria-label={tr("Abrir perfil")}
              onClick={() => setModal("profile")}
            >
              AM
            </button>
          </div>
        </header>
        <main id="main" ref={mainRef} tabIndex={-1}>
          {!allowed(route) ? (
            <section className="panel">
              <Empty
                icon={LockKeyhole}
                title={tr("No tienes permiso para consultar este recurso")}
                action={
                  <Button variant="primary" onClick={() => navigate("Inicio")}>{" "}{tr("Volver a inicio")}{" "}</Button>
                }
              >{" "}{tr("Consulta con el administrador si necesitas acceso.")}{" "}</Empty>
            </section>
          ) : route === "Inicio" ? (
            renderHome()
          ) : route === "Mi aprendizaje" ? (
            renderLearning()
          ) : route === "Asistente IA" ? (
            renderAssistant()
          ) : route === "Revisión de código" ? (
            renderReview()
          ) : route === "Documentos" ? (
            renderDocuments()
          ) : route === "Administración" ? (
            renderAdmin()
          ) : route === "Reporte técnico" ? (
            renderReport()
          ) : (
            renderInvitation()
          )}
          <footer className="page-footer">
            <span>
              NÓDICA <span>·</span>{" "}{tr("Asistencia y revisión con inteligencia artificial")}{" "}</span>
            <span>
              <LockKeyhole size={12} />
              {company}{" "}{tr("· Datos sintéticos")}{" "}</span>
          </footer>
        </main>
      </div>
      {source && (
        <Modal title={tr("Fuente documental")} onClose={() => setSource(null)} wide>
          <div className="source-header">
            <span className="file-icon">
              <FileText size={25} />
            </span>
            <div>
              <h3>{tr(source.title)}</h3>
              <p>
                {company} · v{source.version}
              </p>
            </div>
            <Badge tone={source.status === "Publicado" ? "success" : "warning"}>
              {tr(source.status)}
            </Badge>
          </div>
          <dl className="source-metadata">
            <div>
              <dt>{tr("Ámbito")}</dt>
              <dd>{tr(source.scope)}</dd>
            </div>
            <div>
              <dt>{tr("Clasificación")}</dt>
              <dd>{tr(source.classification)}</dd>
            </div>
            <div>
              <dt>{tr("Responsable")}</dt>
              <dd>{source.owner}</dd>
            </div>
            <div>
              <dt>{tr("Última revisión")}</dt>
              <dd>{source.date}</dd>
            </div>
          </dl>
          {docs.find((d) => d.id === source.id)?.version !== source.version && (
            <div className="notice warning">
              <History size={18} />
              <p>{" "}{tr("Esta cita conserva una versión anterior. La biblioteca tiene una versión más reciente.")}{" "}</p>
            </div>
          )}
          <div className="source-body">
            <span className="eyebrow">{tr("CONTENIDO DE LA FUENTE")}</span>
            <p>{tr(source.body)}</p>
          </div>
          <div className="source-changes">
            <h3>{tr("Cambios de esta versión")}</h3>
            <p>{tr(source.changes)}</p>
          </div>
          {canManage && (
            <div className="modal-actions">
              <Button
                onClick={() => {
                  setDocs((prev) =>
                    prev.map((d) =>
                      d.id === source.id
                        ? {
                            ...d,
                            status:
                              source.status === "Archivado"
                                ? "Borrador"
                                : "Archivado",
                          }
                        : d,
                    ),
                  );
                  log(
                    "Documento " +
                      (source.status === "Archivado"
                        ? "restaurado"
                        : "archivado") +
                      " · " +
                      source.title,
                  );
                  setSource(null);
                  notify("Estado documental actualizado");
                }}
              >
                <Archive size={16} />
                {source.status === "Archivado"
                  ? tr("Restaurar como borrador")
                  : tr("Archivar")}
              </Button>
              {source.status === "Borrador" && (
                <Button
                  variant="primary"
                  onClick={() => {
                    setDocs((prev) =>
                      prev.map((d) =>
                        d.id === source.id
                          ? { ...d, status: "Publicado", version: "1.0" }
                          : d,
                      ),
                    );
                    log("Documento publicado · " + source.title);
                    setSource(null);
                    notify("Documento publicado en esta biblioteca local");
                  }}
                >{" "}{tr("Publicar documento")}{" "}</Button>
              )}
              {source.status === "Publicado" && (
                <p className="supporting">{tr("La sincronización de esta fuente con Learning Core no está disponible.")}</p>
              )}
            </div>
          )}
        </Modal>
      )}
      {modal && (
        <Modal
          title={tr(
            (
              {
                search: "Buscar en tu espacio",
                profile: "Tu perfil",
                workspace: "Tu organización",
                help: "Estamos para ayudarte",
                about: "Evidencia antes de decidir",
                memory: "Preferencias de respuesta",
                notifications: "Avisos del espacio",
                invite: "Registrar persona",
                upload: "Añadir una fuente",
                clearChat: "Eliminar historial",
              } as Record<string, string>
            )[modal] || "NÓDICA"
          )}
          onClose={() => setModal(null)}
          wide={modal === "upload"}
        >
          {modal === "search" && (
            <>
              <div className="input-with-icon">
                <Search size={19} />
                <input
                  autoFocus
                  placeholder={tr("Busca una pantalla o documento…")}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  aria-label="Buscar"
                />
              </div>
              <div className="search-results">
                {[...routes, "Reporte técnico" as Route]
                  .filter(
                    (r) =>
                      allowed(r) &&
                      (r.toLowerCase().includes(query.toLowerCase()) || tr(r).toLowerCase().includes(query.toLowerCase())),
                  )
                  .map((r) => (
                    <button key={r} onClick={() => navigate(r)}>
                      <Layers3 size={17} />
                      {r}
                      <ChevronRight size={15} />
                    </button>
                  ))}
                {visibleDocs
                  .filter((d) =>
                    d.title.toLowerCase().includes(query.toLowerCase()),
                  )
                  .map((d) => (
                    <button
                      key={d.id}
                      onClick={() => {
                        setModal(null);
                        openSource(d);
                      }}
                    >
                      <FileText size={17} />
                      {tr(d.title)}
                      <Badge>v{d.version}</Badge>
                    </button>
                  ))}
                {![...routes, "Reporte técnico"].some(
                  (r) =>
                    allowed(r) && (r.toLowerCase().includes(query.toLowerCase()) || tr(r).toLowerCase().includes(query.toLowerCase())),
                ) &&
                  !visibleDocs.some((d) =>
                    d.title.toLowerCase().includes(query.toLowerCase()),
                  ) && (
                    <Empty icon={Search} title={tr("Sin resultados")}>{" "}{tr("Prueba con otra palabra.")}{" "}</Empty>
                  )}
              </div>
            </>
          )}
          {modal === "profile" && (
            <>
              <div className="profile-card">
                <span className="avatar large">AM</span>
                <h3>Ana Martínez</h3>
                <p>ana@horizonte.example · {company}</p>
              </div>
              <label>{" "}{tr("Explorar como")}{" "}<select
                  value={role}
                  onChange={(e) => {
                    setRole(e.target.value as Role);
                    setModal(null);
                    navigate("Inicio");
                    notify("Vista de " + e.target.value + " activada");
                  }}
                >
                  {roles.map((r) => (
                    <option key={r} value={r}>{tr(r)}</option>
                  ))}
                </select>
              </label>
              <div className="notice">
                <Users size={18} />
                <p>{" "}{tr("El selector permite comprobar los recorridos por rol. No representa autenticación real.")}{" "}</p>
              </div>
            </>
          )}
          {modal === "workspace" && (
            <>
              <div className="company-preview">
                <span className="org-logo large">{company[0]}</span>
                <div>
                  <h3>{company}</h3>
                  <p>{tr("Espacio de referencia · configuración local")}</p>
                </div>
                <Check size={20} />
              </div>
              <div className="notice">
                <LockKeyhole size={18} />
                <p>{" "}{tr("Esta versión muestra un único espacio de referencia. Cambiar de organización o asignar permisos empresariales no está habilitado desde esta pantalla.")}{" "}</p>
              </div>
              {canManage && (
                <Button
                  onClick={() => {
                    setAdminTab("General");
                    navigate("Administración");
                  }}
                >{" "}{tr("Configurar espacio")}{" "}</Button>
              )}
            </>
          )}
          {modal === "help" && (
            <>
              <span className="app-icon pale">
                <CircleHelp size={24} />
              </span>
              <h3 className="top-gap">{tr("Consulta con tu responsable")}</h3>
              <p>{tr("Lucía Fernández · Líder técnico de Ingeniería")}</p>
              <div className="notice info">
                <MessageSquare size={19} />
                <p>{" "}{tr("Para dudas sobre tu ruta, accesos o políticas, consulta al responsable por los canales de tu organización. Esta pantalla no envía mensajes.")}{" "}</p>
              </div>
              <Button
                onClick={() => {
                  setModal(null);
                  navigate("Documentos");
                }}
              >
                <BookOpen size={16} />{" "}{tr("Consultar biblioteca")}{" "}</Button>
            </>
          )}
          {modal === "about" && (
            <>
              <p>{" "}{tr("NÓDICA conecta aprendizaje, conocimiento y revisión de código en un único espacio.")}{" "}</p>
              <div className="trace">
                {[
                  [
                    "Fuentes visibles",
                    "Cada cita conserva el documento y su versión.",
                  ],
                  [
                    "Incertidumbre explícita",
                    "Cuando falta una fuente, el mentor se abstiene.",
                  ],
                  [
                    "Decisión humana",
                    "Los hallazgos distinguen evidencia, confianza y revisión del equipo.",
                  ],
                ].map(([t, d]) => (
                  <div key={t}>
                    <ShieldCheck size={20} />
                    <section>
                      <h3>{tr(t)}</h3>
                      <p>{tr(d)}</p>
                    </section>
                  </div>
                ))}
              </div>
              <Badge>{tr("Fuentes y organización de referencia")}</Badge>
            </>
          )}
          {modal === "memory" && (
            <>
              <p>{" "}{tr("Guarda aquí cómo prefieres recibir la información. Esta preferencia permanece en este navegador; no es memoria persistente de la IA.")}{" "}</p>
              <label>{" "}{tr("Tu preferencia")}{" "}<textarea
                  maxLength={200}
                  value={draftPreference}
                  onChange={(e) => setDraftPreference(e.target.value)}
                  placeholder="Por ejemplo: prefiero explicaciones breves con ejemplos."
                />
              </label>
              <div className="notice">
                <LockKeyhole size={18} />
                <p>{" "}{tr("No se envía a un modelo. Puedes eliminarla en cualquier momento.")}{" "}</p>
              </div>
              <div className="row">
                <Button
                  variant="primary"
                  onClick={() => {
                    setPreference(draftPreference);
                    setModal(null);
                    notify("Preferencia guardada localmente");
                  }}
                >{" "}{tr("Guardar preferencia")}{" "}</Button>
                <Button
                  disabled={!preference}
                  onClick={() => {
                    setPreference("");
                    setDraftPreference("");
                    notify("Preferencia eliminada");
                  }}
                >{" "}{tr("Eliminar")}{" "}</Button>
              </div>
            </>
          )}
          {modal === "notifications" && (
            <>
              <div className="document-row">
                <span className="file-icon">
                  <FileText size={22} />
                </span>
                <div>
                  <strong>{tr("Biblioteca y aprendizaje")}</strong>
                  <p>{tr("Consulta el documento disponible en la biblioteca de este espacio.")}</p>
                </div>
              </div>
              {published.find((d) => d.id === "engineering") && (
                <Button
                  onClick={() => {
                    setModal(null);
                    openSource(published.find((d) => d.id === "engineering")!);
                  }}
                >{" "}{tr("Ver guía de ingeniería")}{" "}</Button>
              )}
              <div className="notice">
                <GraduationCap size={19} />
                <p>
                  {done < 5
                    ? "Tienes módulos pendientes en tu ruta de incorporación."
                    : "¡Has completado tu incorporación!"}
                </p>
              </div>
            </>
          )}
          {modal === "invite" && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (users.some((u) => u.email === inviteEmail)) {
                  notify("Esta persona ya está en el espacio");
                  return;
                }
                setUsers((prev) => [
                  ...prev,
                  {
                    name: inviteEmail.split("@")[0],
                    email: inviteEmail,
                    role: inviteRole,
                    status: "Invitado",
                  },
                ]);
                log("Persona registrada localmente · " + inviteEmail);
                setInviteEmail("");
                setModal(null);
                notify("Persona registrada en este navegador. No se envió ningún correo.");
              }}
            >
              <label>{" "}{tr("Correo de la persona")}{" "}<input
                  type="email"
                  required
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="nombre@empresa.com"
                />
              </label>
              <label>{" "}{tr("Rol")}{" "}<select
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value as Role)}
                >
                  {roles.map((r) => (
                    <option key={r} value={r}>{tr(r)}</option>
                  ))}
                </select>
              </label>
              <p className="supporting">{" "}{tr("Espacio:")}{" "}{company}{tr(". Este registro es local y no enviará correos ni habilitará acceso.")}{" "}</p>
              <div className="modal-actions">
                <Button type="submit" variant="primary">{" "}{tr("Guardar persona localmente")}{" "}</Button>
              </div>
            </form>
          )}
          {modal === "upload" && (
            <>
              <p>{" "}{tr("Añade un archivo de texto y revisa sus metadatos antes de publicarlo. No se enviará a un servidor.")}{" "}</p>
              <label
                className="dropzone"
                onDragOver={(e) => {
                  e.preventDefault();
                  e.currentTarget.classList.add("dragging");
                }}
                onDragLeave={(e) =>
                  e.currentTarget.classList.remove("dragging")
                }
                onDrop={(e) => {
                  e.preventDefault();
                  e.currentTarget.classList.remove("dragging");
                  uploadDocument(e.dataTransfer.files[0]);
                }}
              >
                <Upload size={27} />
                <strong>{tr("Arrastra tu documento o selecciónalo")}</strong>
                <span>{tr("TXT o Markdown · Máximo 2 MB")}</span>
                <input
                  type="file"
                  accept=".txt,.md"
                  onChange={(e) => {
                    uploadDocument(e.target.files?.[0]);
                    e.target.value = "";
                  }}
                />
              </label>
              {uploadState && (
                <div
                  className={
                    "notice " +
                    (uploadState.includes("rechazado") ? "warning" : "info")
                  }
                  role="status"
                >
                  <FileText size={18} />
                  <p>{uploadState}</p>
                </div>
              )}
              {docDraft && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setDocs((prev) => [...prev, docDraft]);
                    log("Borrador documental creado · " + docDraft.title);
                    setDocDraft(null);
                    setModal(null);
                    notify(
                      "Borrador guardado. Revisa la fuente para publicarlo.",
                    );
                  }}
                >
                  <div className="form-grid">
                    <label>{" "}{tr("Título")}{" "}<input
                        required
                        value={docDraft.title}
                        onChange={(e) =>
                          setDocDraft({ ...docDraft, title: e.target.value })
                        }
                      />
                    </label>
                    <label>{" "}{tr("Responsable")}{" "}<input
                        required
                        value={docDraft.owner}
                        onChange={(e) =>
                          setDocDraft({ ...docDraft, owner: e.target.value })
                        }
                      />
                    </label>
                    <label>{" "}{tr("Clasificación")}{" "}<select
                        value={docDraft.classification}
                        onChange={(e) =>
                          setDocDraft({
                            ...docDraft,
                            classification: e.target.value,
                          })
                        }
                      >
                        <option>{tr("Interno")}</option>
                        <option>{tr("Confidencial")}</option>
                      </select>
                    </label>
                    <label>{" "}{tr("Ámbito")}{" "}<select
                        value={docDraft.scope}
                        onChange={(e) =>
                          setDocDraft({ ...docDraft, scope: e.target.value })
                        }
                      >
                        <option>{tr("Ingeniería")}</option>
                        <option>{tr("Toda la empresa")}</option>
                      </select>
                    </label>
                  </div>
                  <div className="modal-actions">
                    <Button type="submit" variant="primary">{" "}{tr("Guardar borrador")}{" "}</Button>
                  </div>
                </form>
              )}
            </>
          )}
          {modal === "clearChat" && (
            <>
              <p>{" "}{tr("Se eliminarán las consultas y sus respuestas guardadas en este navegador.")}{" "}</p>
              <div className="modal-actions">
                <Button onClick={() => setModal(null)}>{" "}{tr("Conservar historial")}{" "}</Button>
                <Button
                  variant="destructive"
                  onClick={() => {
                    setMessages([]);
                    setSelectedChat(null);
                    setModal(null);
                    notify("Historial eliminado");
                  }}
                >{" "}{tr("Eliminar historial")}{" "}</Button>
              </div>
            </>
          )}
        </Modal>
      )}
      {toast && (
        <div className="toast" role="status">
          <CheckCircle2 size={18} />
          <span>{toast}</span>
          <button aria-label="Cerrar aviso" onClick={() => setToast("")}>
            <X size={16} />
          </button>
        </div>
      )}
    </div>
  );
}
function decodeRoute(): Route {
  try {
    const r = decodeURIComponent(location.hash.slice(1)) || "Inicio";
    return [...routes, "Reporte técnico", "Invitación"].includes(r)
      ? (r as Route)
      : "Inicio";
  } catch {
    return "Inicio";
  }
}
function download(name: string, body: string, type: string) {
  const url = URL.createObjectURL(new Blob([body], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
