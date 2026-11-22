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
  source?: Doc;
  error?: boolean;
};
type Audit = { text: string; date: string; actor: string };
type Scan = {
  status: "idle" | "running" | "completed" | "error";
  phase: number;
  duration: number;
  file: string;
  content: string;
  finding: boolean;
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
        <button className="icon-btn" onClick={onClose} aria-label="Cerrar">
          <X size={20} />
        </button>
      </div>
      {children}
    </dialog>
  );
}
export default function App() {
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
  const [provider, setProvider] = useStored("provider", "Disponible");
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
  const [busy, setBusy] = useState(false);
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
  const chatTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const scanTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const scanStart = useRef(0);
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
    document.title = route + " · NÓDICA";
    window.scrollTo(0, 0);
    mainRef.current?.focus({ preventScroll: true });
  }, [route]);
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
      if (chatTimer.current) clearTimeout(chatTimer.current);
      if (scanTimer.current) clearTimeout(scanTimer.current);
    },
    [],
  );
  useEffect(() => {
    if (scan.status === "running") {
      setScan((prev) => ({ ...prev, status: "idle", phase: 0 }));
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
  function sourceFor(question: string) {
    return published.find(
      (d) =>
        d.id ===
        (/rama|git|prueba|revisi[oó]n|integr/i.test(question)
          ? "engineering"
          : /credencial|seguridad|secreto/i.test(question)
            ? "security"
            : /ruta|incorporaci[oó]n|herramienta|bienvenida/i.test(question)
              ? "welcome"
              : ""),
    );
  }
  const activeMessages = selectedChat
    ? messages.filter((m) => m.id === selectedChat)
    : messages;
  function ask(question: string) {
    if (busy || !question.trim()) return;
    setChatInput("");
    setBusy(true);
    setSelectedChat("new");
    const clean = question.trim();
    chatTimer.current = setTimeout(() => {
      let sourceDoc: Doc | undefined;
      if (/rama|git|prueba|revisi[oó]n|integr/i.test(clean))
        sourceDoc = published.find((d) => d.id === "engineering");
      else if (/credencial|seguridad|secreto/i.test(clean))
        sourceDoc = published.find((d) => d.id === "security");
      else if (/ruta|incorporaci[oó]n|herramienta|bienvenida/i.test(clean))
        sourceDoc = published.find((d) => d.id === "welcome");
      const error = provider !== "Disponible";
      const response = error
        ? "El proveedor no respondió en este escenario de demostración. Puedes reintentar o usar la alternativa autorizada."
        : sourceDoc
          ? sourceDoc.body
          : "No tengo información suficiente para afirmarlo. No encuentro una fuente aprobada para esa consulta. Puedes consultar con tu responsable.";
      const messageId = uid();
      setSelectedChat(messageId);
      setMessages((prev) => [
        ...prev,
        {
          id: messageId,
          question: clean,
          answer: response,
          source: error ? undefined : sourceDoc,
          error,
        },
      ]);
      setBusy(false);
    }, 900);
  }
  function cancelAsk() {
    if (chatTimer.current) clearTimeout(chatTimer.current);
    setBusy(false);
    notify("Consulta cancelada");
  }
  function runScan() {
    if (scan.status === "running") return;
    const content = files[file] || "";
    if (!content) {
      notify("Selecciona un archivo con contenido para revisarlo");
      return;
    }
    setDecision("Pendiente de validación");
    setDecisionReason("");
    setFindingOpen(true);
    scanStart.current = performance.now();
    setScan({
      status: "running",
      phase: 0,
      duration: 0,
      file,
      content,
      finding: false,
    });
    let phase = 0;
    const tick = () => {
      phase++;
      if (provider !== "Disponible" && phase === 2) {
        setScan((s) => ({
          ...s,
          status: "error",
          phase,
          duration: Math.round(performance.now() - scanStart.current),
        }));
        return;
      }
      if (phase < 4) {
        setScan((s) => ({ ...s, phase }));
        scanTimer.current = setTimeout(tick, 700);
      } else {
        const finding =
          /return\s+total\s*\/\s*values\.length/.test(content) &&
          /values\.reduce/.test(content);
        setScan({
          status: "completed",
          phase: 4,
          duration: Math.round(performance.now() - scanStart.current),
          file,
          content,
          finding,
        });
        log("Revisión de demostración completada · " + file);
      }
    };
    scanTimer.current = setTimeout(tick, 700);
  }
  function cancelScan() {
    if (scanTimer.current) clearTimeout(scanTimer.current);
    setScan((s) => ({ ...s, status: "idle", phase: 0 }));
    notify("Revisión cancelada. Tus archivos se conservaron.");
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
    notify("Decisión registrada en la demostración");
  }
  function exportReport() {
    if (scan.status !== "completed") return;
    const data = {
      producto: "NÓDICA",
      modo: "Demostración frontend; no es un análisis real de seguridad",
      organizacion: company,
      archivo: scan.file,
      duracion_ms: scan.duration,
      hallazgos: scan.finding
        ? [
            {
              titulo: "Promedio de una lista vacía",
              linea:
                scan.content
                  .split("\n")
                  .findIndex((l) =>
                    l.includes("return total / values.length"),
                  ) + 1,
              severidad: "Media",
              confianza: "Alta para el ejemplo sintético",
              estado: decision,
              motivo: decisionReason,
              responsable: owner,
              evidencia:
                "El patrón del ejemplo divide entre la longitud de una lista que puede estar vacía.",
              discrepancia:
                "El contrato no define todavía qué devolver para una lista vacía.",
            },
          ]
        : [],
      audit,
    };
    download(
      "nodica-reporte.json",
      JSON.stringify(data, null, 2),
      "application/json",
    );
    log("Reporte JSON exportado");
  }
  async function uploadDocument(f?: File) {
    if (!f) return;
    setUploadState("Validando " + f.name + "…");
    if (f.size > 2_000_000 || !f.name.match(/\.(txt|md)$/i)) {
      setUploadState(
        "Archivo rechazado. Usa .txt o .md de hasta 2 MB para esta demostración.",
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
    if (f.size > 200_000 || !f.name.match(/\.(ts|tsx|js|jsx|md)$/i)) {
      notify("Usa un archivo .ts, .tsx, .js, .jsx o .md de hasta 200 KB");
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
        <div className="eyebrow">TU ESPACIO DE TRABAJO</div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {action}
    </div>
  );
  const sourceButton = (d: Doc) => (
    <button className="source-link" onClick={() => openSource(d)}>
      <FileText size={15} />
      {d.title}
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
                {new Date(a.date).toLocaleString("es-CO", {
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
      <Empty icon={History} title="Todo comienza aquí">
        Las decisiones y publicaciones que realices aparecerán en este historial
        local.
      </Empty>
    );
  function evidence() {
    return (
      <>
        <div className="row wrap">
          <Badge tone="warning">Severidad media</Badge>
          <Badge
            tone={
              decision === "Falso positivo"
                ? "neutral"
                : decision === "Confirmado por revisión humana"
                  ? "success"
                  : "info"
            }
          >
            {decision}
          </Badge>
        </div>
        <h3 className="finding-title">Promedio de una lista vacía</h3>
        <p>
          Una lista sin valores provoca una división entre cero. El ejemplo
          devuelve <code>NaN</code>; el contrato aún debe definir la respuesta
          esperada.
        </p>
        <div className="evidence-facts">
          <div>
            <span>Archivo y ubicación</span>
            <button
              className="inline-link"
              onClick={() => {
                setFile(scan.file);
                navigate("Revisión de código");
                setTimeout(() => {
                  const line =
                    scan.content
                      .split("\n")
                      .findIndex((l) =>
                        l.includes("return total / values.length"),
                      ) + 1;
                  editorRef.current?.revealLineInCenter(line);
                  editorRef.current?.setPosition({
                    lineNumber: line,
                    column: 1,
                  });
                  editorRef.current?.focus();
                }, 350);
              }}
            >
              {scan.file}:
              {scan.content
                .split("\n")
                .findIndex((l) => l.includes("return total / values.length")) +
                1}
            </button>
          </div>
          <div>
            <span>Confianza</span>
            <strong>Alta en el ejemplo sintético</strong>
          </div>
          <div>
            <span>Origen de la evidencia</span>
            <strong>Regla local de demostración</strong>
          </div>
        </div>
        <div className="notice info">
          <Lightbulb size={18} />
          <p>
            Hipótesis de calidad pendiente de validación. Los jueces mostrados
            son simulados.
          </p>
        </div>
        {published.find((d) => d.id === "engineering") &&
          sourceButton(published.find((d) => d.id === "engineering")!)}
        <details className="details">
          <summary>Comparar jueces y árbitro</summary>
          <div className="trace">
            <div>
              <ShieldCheck size={18} />
              <section>
                <strong>
                  Juez de calidad <Badge>Simulado</Badge>
                </strong>
                <p>Propone cubrir la lista vacía con una prueba.</p>
              </section>
            </div>
            <div>
              <Layers3 size={18} />
              <section>
                <strong>
                  Juez de arquitectura{" "}
                  <Badge tone="warning">Discrepancia</Badge>
                </strong>
                <p>
                  El contrato no define si se debe lanzar un error o devolver un
                  valor.
                </p>
              </section>
            </div>
            <div>
              <CheckCheck size={18} />
              <section>
                <strong>Árbitro</strong>
                <p>
                  Conserva la discrepancia. Solicita una decisión humana sobre
                  el contrato.
                </p>
              </section>
            </div>
          </div>
        </details>
        {decisionReason && (
          <div className="notice">
            <CheckCircle2 size={18} />
            <p>
              <strong>Motivo registrado:</strong> {decisionReason}
            </p>
          </div>
        )}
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
            <span className="status-dot" />
            {company} · espacio de demostración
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
                <GraduationCap size={19} /> TU DESARROLLO, PASO A PASO
              </div>
              <h2>
                {assigned
                  ? "Haz espacio para\nlo que viene."
                  : "Tu aprendizaje\ncomienza aquí."}
              </h2>
              <p>
                {assigned
                  ? "Continúa tu incorporación a ingeniería. Un paso más cerca de tu primera contribución."
                  : "Aún no tienes una ruta asignada. Consulta con tu responsable."}
              </p>
              {assigned && (
                <>
                  <div className="progress-meta">
                    <span>Incorporación de ingeniería</span>
                    <strong>{done * 20}%</strong>
                  </div>
                  <progress
                    value={done}
                    max={5}
                    aria-label="Avance de incorporación"
                  />
                  <div className="hero-footer">
                    <Button
                      variant="light"
                      onClick={() => navigate("Mi aprendizaje")}
                    >
                      {done === 5
                        ? "Ver mi capacitación"
                        : "Continuar capacitación"}
                    </Button>
                    <span>{done} de 5 módulos</span>
                  </div>
                </>
              )}
              {!assigned && (
                <Button variant="light" onClick={() => setModal("help")}>
                  Consultar con mi responsable
                </Button>
              )}
            </div>
          </section>
          <section className="mentor-card">
            <div className="row between">
              <span className="app-icon mint">
                <Sparkles size={24} />
              </span>
              <Badge tone="ai">TU MENTOR IA</Badge>
            </div>
            <h2>El conocimiento de tu equipo, a una pregunta.</h2>
            <p>
              Consulta procedimientos y políticas con fuentes claras y el
              contexto de {company}.
            </p>
            <div className="suggestion-preview">
              <MessageSquare size={17} />
              <span>¿Cómo creo mi primera rama?</span>
            </div>
            <Button variant="primary" onClick={() => navigate("Asistente IA")}>
              Abrir el asistente <Sparkles size={16} />
            </Button>
            <span className="supporting">
              <LockKeyhole size={13} /> Solo documentos de tu organización
            </span>
          </section>
        </div>
        <div className="section-heading">
          <div>
            <h2>Tu trabajo, conectado</h2>
            <p>Accesos a las herramientas de tu día a día.</p>
          </div>
          <Badge>{role}</Badge>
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
                  ? "Última revisión disponible"
                  : "Listo para tu primer análisis",
            },
            {
              r: "Documentos" as Route,
              icon: FileText,
              title: "Biblioteca de equipo",
              text: "Una fuente común de conocimiento.",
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
                <h3>{item.title}</h3>
                <p>{item.text}</p>
                <div className="quick-meta">{item.meta}</div>
              </button>
            ))}
        </div>
        <div className="home-bottom">
          <section className="panel">
            <div className="panel-heading">
              <div>
                <h2>Lo nuevo en tu espacio</h2>
                <p>Conocimiento que sigue evolucionando.</p>
              </div>
              <button
                className="inline-link"
                onClick={() => navigate("Documentos")}
              >
                Ver biblioteca
              </button>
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
                  <strong>{d.title}</strong>
                  <p>
                    {d.scope} · Actualizado el {d.date}
                  </p>
                </div>
                <Badge>v{d.version}</Badge>
              </button>
            ))}
          </section>
          <section className="tip-panel">
            <span className="eyebrow">
              <ShieldCheck size={16} /> CONFIANZA POR DISEÑO
            </span>
            <h3>Las buenas respuestas muestran de dónde vienen.</h3>
            <p>
              En NÓDICA puedes consultar la fuente, su versión y la evidencia
              detrás de cada sugerencia.
            </p>
            <button className="inline-link" onClick={() => setModal("about")}>
              Conocer cómo funciona
            </button>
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
            <GraduationCap size={14} /> Ingeniería
          </Badge>,
        )}
        {!assigned ? (
          <section className="panel">
            <Empty
              icon={GraduationCap}
              title="Aún no tienes una ruta asignada"
              action={
                <Button onClick={() => setModal("help")}>
                  Consultar con mi responsable
                </Button>
              }
            >
              Tu responsable te ayudará a encontrar el programa adecuado.
            </Empty>
          </section>
        ) : (
          <>
            <div className="learning-summary panel">
              <span className="app-icon pale">
                <GraduationCap size={24} />
              </span>
              <div>
                <strong>Incorporación de ingeniería</strong>
                <p>
                  {done === 5
                    ? "Ruta completada. Ya puedes repasar tus módulos."
                    : "Tu progreso se guarda en este navegador."}
                </p>
              </div>
              <div className="learning-progress">
                <div className="row between">
                  <span>{done} de 5 completados</span>
                  <strong>{done * 20}%</strong>
                </div>
                <progress
                  value={done}
                  max={5}
                  aria-label="Módulos completados"
                />
              </div>
            </div>
            <div className="learning-layout">
              <section className="panel steps-panel">
                <div className="panel-heading">
                  <h2>Tu ruta</h2>
                  <Badge>43 min</Badge>
                </div>
                {lessons.map((l, i) => (
                  <button
                    key={l.title}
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
                      <strong>{l.title}</strong>
                      <p>
                        {l.time} ·{" "}
                        {i < done
                          ? "Completado"
                          : i === done
                            ? "En curso"
                            : "Bloqueado"}
                      </p>
                    </div>
                    {lesson === i && <span className="selected-marker" />}
                  </button>
                ))}
                <div className="notice">
                  <CircleHelp size={18} />
                  <p>Los módulos se habilitan al verificar el paso anterior.</p>
                </div>
              </section>
              <section className="panel lesson-content">
                <div className="row between">
                  <Badge tone="info">Módulo {lesson + 1} de 5</Badge>
                  <span className="supporting">
                    <Clock3 size={14} />
                    {lessons[lesson].time} de lectura y práctica
                  </span>
                </div>
                <h2>{lessons[lesson].title}</h2>
                <p className="lead">{lessons[lesson].description}</p>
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
                <h3>Lo que necesitas saber</h3>
                <p className="reading">{lessons[lesson].body}</p>
                {published.find((d) => d.id === lessons[lesson].source) &&
                  sourceButton(
                    published.find((d) => d.id === lessons[lesson].source)!,
                  )}
                <div className="quiz">
                  <div className="row">
                    <span className="app-icon small pale">
                      <CheckCheck size={18} />
                    </span>
                    <h3>Comprueba lo aprendido</h3>
                  </div>
                  <fieldset disabled={lesson < done}>
                    <legend>{lessons[lesson].question}</legend>
                    {lessons[lesson].options.map((o, i) => (
                      <label
                        className={
                          "quiz-option " + (answer === i ? "chosen" : "")
                        }
                        key={o}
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
                        {o}
                      </label>
                    ))}
                  </fieldset>
                  {checked && answer !== lessons[lesson].correct && (
                    <div className="notice warning" role="alert">
                      <TriangleAlert size={18} />
                      <p>Revisa el contenido y vuelve a intentarlo.</p>
                    </div>
                  )}
                  {lesson < done ? (
                    <div className="notice success">
                      <CheckCircle2 size={18} />
                      <p>Actividad verificada y módulo completado.</p>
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
                      <Check size={16} />
                      Verificar y completar
                    </Button>
                  )}
                </div>
                <div className="lesson-footer">
                  <span>¿Necesitas más contexto?</span>
                  <Button onClick={() => navigate("Asistente IA")}>
                    <Sparkles size={16} />
                    Consultar al mentor
                  </Button>
                  {lesson < done && lesson < 4 && (
                    <Button
                      onClick={() => {
                        setLesson(lesson + 1);
                        setAnswer(null);
                        setChecked(false);
                      }}
                    >
                      Siguiente módulo
                    </Button>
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
          "Tu mentor, con el conocimiento autorizado de " + company + ".",
          <Badge tone="ai">
            <Sparkles size={14} /> Asistente empresarial
          </Badge>,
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
              <Plus size={17} />
              Nueva consulta
            </Button>
            <div className="small-heading">TUS CONVERSACIONES</div>
            {messages.length ? (
              messages
                .slice()
                .reverse()
                .map((m) => (
                  <button
                    key={m.id}
                    className={
                      "history-item " + (m.id === selectedChat ? "active" : "")
                    }
                    onClick={() => setSelectedChat(m.id)}
                  >
                    <MessageSquare size={16} />
                    <span>{m.question}</span>
                  </button>
                ))
            ) : (
              <p className="muted sidebar-empty">
                Tus consultas aparecerán aquí.
              </p>
            )}
            <div className="conversation-bottom">
              <div className="notice">
                <LockKeyhole size={17} />
                <p>
                  Ámbito: {company}. {published.length} fuentes publicadas.
                </p>
              </div>
              <button
                className="inline-link"
                onClick={() => {
                  setDraftPreference(preference);
                  setModal("memory");
                }}
              >
                <Settings2 size={15} />
                Preferencias y memoria
              </button>
              {messages.length > 0 && (
                <button
                  className="inline-link muted"
                  onClick={() => setModal("clearChat")}
                >
                  Eliminar historial local
                </button>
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
                  <strong>Mentor NÓDICA</strong>
                  <p>Fuentes de {company}</p>
                </div>
              </div>
              <Badge tone={provider === "Disponible" ? "neutral" : "warning"}>
                {provider === "Disponible" ? "Demostración" : "Modo degradado"}
              </Badge>
            </div>
            <div className="chat-messages">
              {!activeMessages.length && !busy ? (
                <div className="chat-welcome">
                  <span className="mentor-orb">
                    <Sparkles size={34} />
                  </span>
                  <h2>¿Qué quieres descubrir hoy?</h2>
                  <p>
                    Entiende un proceso, encuentra una política o da el
                    siguiente paso en tu aprendizaje.
                  </p>
                  <div className="prompt-grid">
                    {[
                      {
                        icon: GraduationCap,
                        q: "Entender mi ruta de incorporación",
                      },
                      { icon: Code2, q: "¿Cómo creo una rama de trabajo?" },
                      {
                        icon: ShieldCheck,
                        q: "¿Dónde guardo las credenciales?",
                      },
                    ].map((p) => (
                      <button key={p.q} onClick={() => ask(p.q)}>
                        <p.icon size={19} />
                        <span>{p.q}</span>
                        <Plus size={15} />
                      </button>
                    ))}
                  </div>
                  <p className="chat-disclaimer">
                    Respuestas de ejemplo · No hay un proveedor de IA conectado.
                  </p>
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
                          <Badge>Respuesta simulada</Badge>
                        </div>
                        <p>{m.answer}</p>
                        {m.source && (
                          <div className="citation-wrap">
                            <span className="small-heading">
                              FUENTE CONSULTADA
                            </span>
                            {sourceButton(m.source)}
                          </div>
                        )}
                        {m.error ? (
                          <div className="row wrap">
                            <Button onClick={() => ask(m.question)}>
                              <RotateCcw size={15} />
                              Reintentar
                            </Button>
                            <Button
                              onClick={() => {
                                setProvider("Disponible");
                                setSelectedChat(null);
                                setMessages((prev) => [
                                  ...prev,
                                  {
                                    id: uid(),
                                    question: m.question,
                                    answer:
                                      "Alternativa simulada: " +
                                      (sourceFor(m.question)?.body ||
                                        "No encuentro una fuente aprobada para esa consulta. Consulta con tu responsable."),
                                    source: sourceFor(m.question),
                                  },
                                ]);
                                log(
                                  "Alternativa autorizada simulada utilizada",
                                );
                              }}
                            >
                              Usar alternativa autorizada
                            </Button>
                          </div>
                        ) : (
                          !m.source && (
                            <Button onClick={() => setModal("help")}>
                              Consultar con mi responsable
                            </Button>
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
                    <strong>Consultando fuentes autorizadas</strong>
                    <p>Preparando una respuesta de demostración…</p>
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
              <label className="sr-only" htmlFor="chat-question">
                Tu consulta al mentor
              </label>
              <textarea
                id="chat-question"
                placeholder="Pregunta sobre el conocimiento de tu equipo…"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    ask(chatInput);
                  }
                }}
                rows={2}
                disabled={busy}
              />
              <div className="compose-bottom">
                <span>
                  <LockKeyhole size={13} />
                  {company} · Documentos autorizados
                </span>
                {busy ? (
                  <Button onClick={cancelAsk}>Cancelar</Button>
                ) : (
                  <Button
                    variant="primary"
                    type="submit"
                    disabled={!chatInput.trim()}
                    aria-label="Enviar consulta"
                  >
                    <Send size={17} />
                  </Button>
                )}
              </div>
            </form>
            <p className="chat-note">
              Verifica las fuentes antes de tomar una decisión. NÓDICA puede
              abstenerse si falta información.
            </p>
          </section>
        </div>
      </>
    );
  }
  function renderReview() {
    const phases = [
      "Preparando fragmento",
      "Aplicando regla local",
      "Comparando jueces simulados",
      "Generando reporte",
    ];
    return (
      <>
        {titleBlock(
          "Código claro. Decisiones informadas.",
          "Explora el código y entiende la evidencia antes de decidir.",
          <div className="row wrap">
            <label className="btn secondary upload-label">
              <Upload size={16} />
              Cargar archivo
              <input
                type="file"
                accept=".ts,.tsx,.js,.jsx,.md"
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
                ? "Nueva revisión"
                : "Iniciar revisión"}
            </Button>
          </div>,
        )}
        <div className="review-toolbar panel">
          <div className="row wrap">
            <span className="repo-icon">
              <Folder size={18} />
            </span>
            <strong>horizonte / metrics</strong>
            <Badge>Repositorio sintético</Badge>
            <span className="divider" />
            <span className="supporting">
              {Object.keys(files).length} archivos locales
            </span>
          </div>
          <span className="supporting">
            <LockKeyhole size={14} />
            {company}
          </span>
        </div>
        {scan.status === "running" && (
          <div className="panel scan-progress" role="status">
            <div className="row between">
              <strong>{phases[scan.phase]}</strong>
              <Button onClick={cancelScan}>Cancelar</Button>
            </div>
            <div className="phase-track">
              {phases.map((p, i) => (
                <span
                  key={p}
                  className={
                    i < scan.phase ? "done" : i === scan.phase ? "running" : ""
                  }
                >
                  {i < scan.phase ? <Check size={15} /> : <span>{i + 1}</span>}
                  {p}
                </span>
              ))}
            </div>
            <p>
              Fase {scan.phase + 1} de 4 · Simulación local, sin envío de
              código.
            </p>
          </div>
        )}
        {scan.status === "error" && (
          <div className="notice warning" role="alert">
            <TriangleAlert size={20} />
            <div>
              <strong>El proveedor no respondió</strong>
              <p>
                Se conservaron el archivo y la selección. Reintenta o activa la
                alternativa autorizada de demostración.
              </p>
              <div className="row wrap">
                <Button onClick={runScan}>Reintentar</Button>
                <Button
                  onClick={() => {
                    setProvider("Disponible");
                    notify(
                      "Alternativa simulada activada. Inicia de nuevo la revisión.",
                    );
                  }}
                >
                  Usar alternativa autorizada
                </Button>
              </div>
            </div>
          </div>
        )}
        {scan.status === "completed" && (
          <div className="review-result-strip">
            <div className="row">
              <CheckCircle2 size={19} />
              <strong>Revisión de demostración completada</strong>
            </div>
            <span>
              {scan.finding
                ? "1 hallazgo pendiente de revisión"
                : "Sin coincidencias de la regla de ejemplo"}{" "}
              · {(scan.duration / 1000).toFixed(1)} s observados
            </span>
            <button
              className="inline-link"
              onClick={() => navigate("Reporte técnico")}
            >
              Ver reporte
            </button>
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
              <span className="small-heading">EXPLORADOR</span>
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
                {scan.finding && f === scan.file && (
                  <span className="finding-count">1</span>
                )}
              </button>
            ))}
            <div className="omitted">
              <LockKeyhole size={14} />
              <span>
                1 archivo de ejemplo omitido por permisos. Su contenido no se
                incluye.
              </span>
            </div>
          </aside>
          <section className="panel code-panel">
            <div className="editor-tabs">
              <span>
                <FileCode2 size={16} />
                {file.split("/").pop()}
              </span>
              <Badge>Solo lectura</Badge>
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
                <div className="loading">Cargando editor de código…</div>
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
              <span>Contenido local · {company}</span>
            </div>
            {scan.status === "completed" && scan.finding && !findingOpen && (
              <Button onClick={() => setFindingOpen(true)}>
                Mostrar evidencias
              </Button>
            )}
          </section>
          {findingOpen && scan.status === "completed" && scan.finding && (
            <aside className="panel finding-inspector">
              <div className="panel-heading">
                <h2>Evidencias</h2>
                <button
                  className="icon-btn"
                  aria-label="Plegar evidencias"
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
                    {t}
                  </button>
                ))}
              </div>
              {reviewTab === "Hallazgo" ? (
                evidence()
              ) : (
                <>
                  <div className="notice info">
                    <Activity size={18} />
                    <p>
                      Estas trazas describen acciones simuladas y no muestran
                      razonamientos privados.
                    </p>
                  </div>
                  <div className="trace">
                    {[
                      "Fragmento local preparado",
                      "Regla del ejemplo aplicada",
                      "Juez de calidad simulado",
                      "Juez de arquitectura simulado",
                      "Árbitro simulado",
                    ].map((t) => (
                      <div key={t}>
                        <CheckCircle2 size={17} />
                        <section>
                          <strong>{t}</strong>
                          <p>Completado · demostración</p>
                        </section>
                      </div>
                    ))}
                  </div>
                </>
              )}
              <Button
                variant="primary"
                onClick={() => navigate("Reporte técnico")}
              >
                Abrir reporte técnico
              </Button>
            </aside>
          )}
        </div>
        <div className="notice">
          <ShieldCheck size={18} />
          <p>
            La revisión busca únicamente el patrón del ejemplo de promedio. No
            ejecuta pruebas ni realiza un análisis real de seguridad.
          </p>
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
          "Fuentes de " + company + ", con contexto, responsable y versión.",
          canManage ? (
            <Button
              variant="primary"
              onClick={() => {
                setModal("upload");
                setDocDraft(null);
                setUploadState("");
              }}
            >
              <Plus size={17} />
              Subir documento
            </Button>
          ) : (
            <Badge>
              <LockKeyhole size={14} />
              Consulta autorizada
            </Badge>
          ),
        )}
        <div className="stat-grid three">
          <div className="stat-card">
            <span className="app-icon pale">
              <FileText size={22} />
            </span>
            <div>
              <strong>{published.length}</strong>
              <p>Documentos publicados</p>
            </div>
          </div>
          <div className="stat-card">
            <span className="app-icon mint">
              <ShieldCheck size={22} />
            </span>
            <div>
              <strong>{new Set(visibleDocs.map((d) => d.owner)).size}</strong>
              <p>Responsables de contenido</p>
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
                  : "Solo vigentes"}
              </strong>
              <p>
                {canManage
                  ? "Borradores por revisar"
                  : "Fuentes para el asistente"}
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
                    ? "Publicados"
                    : t === "Borrador"
                      ? "Borradores"
                      : t === "Archivado"
                        ? "Archivados"
                        : t}
                </button>
              ))}
            </div>
            <div className="input-with-icon">
              <Search size={17} />
              <input
                aria-label="Buscar documentos"
                placeholder="Buscar documento…"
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
                    <th>Documento</th>
                    <th>Estado</th>
                    <th>Ámbito y clasificación</th>
                    <th>Responsable</th>
                    <th>Última revisión</th>
                    <th>
                      <span className="sr-only">Acciones</span>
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
                            <strong>{d.title}</strong>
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
                          {d.status}
                        </Badge>
                      </td>
                      <td>
                        <strong className="cell-normal">{d.scope}</strong>
                        <small>{d.classification}</small>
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
              title="No encontramos documentos"
              action={
                <Button
                  onClick={() => {
                    setDocQuery("");
                    setDocFilter("Todos");
                  }}
                >
                  Limpiar filtros
                </Button>
              }
            >
              Prueba otro término o consulta con el responsable del contenido.
            </Empty>
          )}
          <div className="table-footer">
            <span>
              {list.length} documentos · {company}
            </span>
            <span>
              <LockKeyhole size={13} />
              Contenido de tu organización
            </span>
          </div>
        </section>
        <div className="notice info">
          <Lightbulb size={18} />
          <p>
            El asistente utiliza únicamente documentos publicados. Los
            borradores y archivos archivados quedan fuera de sus respuestas.
          </p>
        </div>
      </>
    );
  }
  function renderReport() {
    return (
      <>
        {titleBlock(
          "Un hallazgo. Toda la evidencia.",
          "Reporte técnico de " + company + " · repositorio de demostración.",
          <div className="row wrap">
            <Button
              disabled={scan.status !== "completed"}
              onClick={exportReport}
            >
              <Download size={16} />
              Exportar JSON
            </Button>
            <Button
              disabled={scan.status !== "completed"}
              onClick={() => window.print()}
            >
              <FileText size={16} />
              Imprimir / PDF
            </Button>
          </div>,
        )}
        {scan.status !== "completed" ? (
          <section className="panel">
            <Empty
              icon={Code2}
              title="Todavía no hay una revisión completada"
              action={
                <Button
                  variant="primary"
                  onClick={() => navigate("Revisión de código")}
                >
                  Ir a revisión de código
                </Button>
              }
            >
              Inicia una revisión de demostración para generar el reporte y
              consultar sus evidencias.
            </Empty>
          </section>
        ) : (
          <>
            <div className="stat-grid three">
              <div className="stat-card">
                <span className="app-icon pale">
                  <FileCode2 size={22} />
                </span>
                <div>
                  <strong>1</strong>
                  <p>Archivo analizado localmente</p>
                </div>
              </div>
              <div className="stat-card">
                <span className="app-icon amber">
                  <TriangleAlert size={22} />
                </span>
                <div>
                  <strong>{scan.finding ? 1 : 0}</strong>
                  <p>Hallazgos de severidad media</p>
                </div>
              </div>
              <div className="stat-card">
                <span className="app-icon mint">
                  <Clock3 size={22} />
                </span>
                <div>
                  <strong>{(scan.duration / 1000).toFixed(1)} s</strong>
                  <p>Duración observada de la demo</p>
                </div>
              </div>
            </div>
            {scan.finding ? (
              <div className="report-layout">
                <section className="panel">
                  <div className="panel-heading">
                    <h2>Detalle del hallazgo</h2>
                    <Badge>CALIDAD</Badge>
                  </div>
                  {evidence()}
                </section>
                <section className="panel">
                  <div className="panel-heading">
                    <h2>Revisión humana</h2>
                    <span className="app-icon small pale">
                      <Users size={18} />
                    </span>
                  </div>
                  <p>
                    La decisión final pertenece al equipo. Registra el
                    responsable y el motivo para conservar el contexto.
                  </p>
                  <label>
                    Responsable
                    <select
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
                      <label>
                        Motivo de la decisión
                        <textarea
                          value={reason}
                          onChange={(e) => setReason(e.target.value)}
                          placeholder="Describe qué verificaste y por qué tomas esta decisión…"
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
                          <Check size={16} />
                          Confirmar
                        </Button>
                        <Button
                          disabled={!reason.trim()}
                          onClick={() => decide("Falso positivo")}
                        >
                          <XCircle size={16} />
                          Descartar
                        </Button>
                      </div>
                      <p className="supporting top-gap">
                        Confirmar por revisión humana no equivale a confirmar
                        por una prueba ejecutada.
                      </p>
                    </>
                  ) : (
                    <div className="notice">
                      <LockKeyhole size={17} />
                      <p>
                        Solo el líder técnico o administrador puede registrar
                        una decisión.
                      </p>
                    </div>
                  )}
                  <div className="rule" />
                  <h3>Historial de decisiones</h3>
                  {auditList()}
                </section>
              </div>
            ) : (
              <section className="panel">
                <Empty
                  icon={CheckCircle2}
                  title="Sin coincidencias de la regla de ejemplo"
                >
                  El archivo seleccionado no contiene el patrón que busca esta
                  demostración. Esto no acredita que el código esté libre de
                  problemas.
                </Empty>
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
            <ShieldCheck size={14} />
            Administrador
          </Badge>,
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
              {t}
            </button>
          ))}
        </div>
        {adminTab === "General" && (
          <div className="admin-layout">
            <section className="panel">
              <div className="panel-heading">
                <h2>Identidad de la empresa</h2>
                <Building2 size={20} />
              </div>
              <div className="company-preview">
                <span className="org-logo large">{company[0]}</span>
                <div>
                  <strong>{company}</strong>
                  <p>Espacio de trabajo · Plan de demostración</p>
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
                <label>
                  Nombre de la organización
                  <input
                    required
                    maxLength={60}
                    value={draftCompany}
                    onChange={(e) => setDraftCompany(e.target.value)}
                  />
                </label>
                <label>
                  Equipo principal
                  <input value="Ingeniería" readOnly />
                </label>
                <div className="notice">
                  <LockKeyhole size={17} />
                  <p>
                    La identidad visual es compartida; el conocimiento pertenece
                    a cada organización.
                  </p>
                </div>
                <Button type="submit" variant="primary">
                  Guardar cambios
                </Button>
              </form>
            </section>
            <section className="panel">
              <div className="panel-heading">
                <h2>Resumen del espacio</h2>
                <Layers3 size={20} />
              </div>
              <div className="summary-rows">
                <div>
                  <span>Personas</span>
                  <strong>{users.length}</strong>
                </div>
                <div>
                  <span>Documentos publicados</span>
                  <strong>{published.length}</strong>
                </div>
                <div>
                  <span>Ruta de incorporación</span>
                  <Badge tone={assigned ? "success" : "neutral"}>
                    {assigned ? "Asignada" : "Sin asignar"}
                  </Badge>
                </div>
                <div>
                  <span>Almacenamiento de esta demo</span>
                  <strong>Este navegador</strong>
                </div>
              </div>
              <h3 className="top-gap">Recorrido de bienvenida</h3>
              <p>Comprueba cómo llega una nueva persona a su primer módulo.</p>
              <Button onClick={() => navigate("Invitación")}>
                <ExternalLink size={16} />
                Abrir invitación de ejemplo
              </Button>
            </section>
          </div>
        )}
        {adminTab === "Personas" && (
          <section className="panel">
            <div className="panel-heading">
              <div>
                <h2>Personas y permisos</h2>
                <p>Roles para cada responsabilidad.</p>
              </div>
              <Button variant="primary" onClick={() => setModal("invite")}>
                <Plus size={16} />
                Invitar persona
              </Button>
            </div>
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Persona</th>
                    <th>Rol</th>
                    <th>Estado</th>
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
                          value={u.role}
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
                            <option key={r}>{r}</option>
                          ))}
                        </select>
                      </td>
                      <td>
                        <Badge
                          tone={u.status === "Activo" ? "success" : "info"}
                        >
                          {u.status}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="notice">
              <Users size={18} />
              <p>
                Las invitaciones se guardan localmente. No se envían correos
                desde este frontend.
              </p>
            </div>
          </section>
        )}
        {adminTab === "Rutas" && (
          <section className="panel">
            <div className="panel-heading">
              <div>
                <h2>Ruta de incorporación</h2>
                <p>Ingeniería · 5 módulos · 43 minutos estimados</p>
              </div>
              <Badge tone={assigned ? "success" : "neutral"}>
                {assigned ? "Asignada a Ana" : "Sin asignar"}
              </Badge>
            </div>
            {lessons.map((l, i) => (
              <div className="route-admin-row" key={l.title}>
                <span className="step-number">{i + 1}</span>
                <div>
                  <strong>{l.title}</strong>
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
                  notify(assigned ? "Ruta retirada" : "Ruta asignada");
                }}
              >
                {assigned ? "Retirar asignación" : "Asignar a Ana"}
              </Button>
              <Button onClick={() => navigate("Mi aprendizaje")}>
                Vista del colaborador
              </Button>
            </div>
          </section>
        )}
        {adminTab === "Políticas" && (
          <div className="admin-layout">
            <section className="panel">
              <div className="panel-heading">
                <h2>Política de ingeniería</h2>
                <Badge>
                  v{docs.find((d) => d.id === "engineering")?.version}
                </Badge>
              </div>
              <p>
                Revisa el contenido y publica una versión con un registro de
                cambios.
              </p>
              <label>
                Contenido autorizado
                <textarea
                  rows={8}
                  value={policyDraft}
                  onChange={(e) => setPolicyDraft(e.target.value)}
                />
              </label>
              <label>
                Qué cambió
                <input
                  value={changeNote}
                  onChange={(e) => setChangeNote(e.target.value)}
                  placeholder="Describe el cambio de esta versión"
                />
              </label>
              <div className="row wrap">
                <Button
                  onClick={() => {
                    log("Borrador de política guardado");
                    notify("Borrador guardado en este navegador");
                  }}
                >
                  Guardar borrador
                </Button>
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
                      "Política publicada. Las citas anteriores conservan su versión.",
                    );
                  }}
                >
                  Publicar versión
                </Button>
              </div>
            </section>
            <section className="panel">
              <h2>Reglas del espacio</h2>
              <div className="summary-rows">
                <div>
                  <span>Revisión humana</span>
                  <Badge tone="success">Obligatoria</Badge>
                </div>
                <div>
                  <span>Documentos del asistente</span>
                  <strong>Solo publicados</strong>
                </div>
                <div>
                  <span>Correcciones automáticas</span>
                  <strong>Desactivadas</strong>
                </div>
                <div>
                  <span>Credenciales en documentos</span>
                  <strong>Rechazadas por regla local</strong>
                </div>
              </div>
              <div className="notice info">
                <ShieldCheck size={18} />
                <p>
                  Las reglas se representan en esta interfaz. Su aplicación real
                  necesita un servidor.
                </p>
              </div>
            </section>
          </div>
        )}
        {adminTab === "Inteligencia empresarial" && (
          <>
            <div className="notice info">
              <Sparkles size={19} />
              <p>
                Configuración visual de proveedores y agentes. Ninguna clave ni
                conexión real se utiliza en esta demostración.
              </p>
            </div>
            <div className="provider-grid">
              {["DeepSeek", "Qwen"].map((name, i) => (
                <section className="panel provider-card" key={name}>
                  <div className="row between">
                    <span className={"provider-symbol " + (i ? "qwen" : "")}>
                      {i ? <Layers3 size={25} /> : <Zap size={25} />}
                    </span>
                    <Badge
                      tone={
                        i
                          ? "neutral"
                          : provider === "Disponible"
                            ? "info"
                            : "warning"
                      }
                    >
                      {i
                        ? "Sin conectar"
                        : provider === "Disponible"
                          ? "Configurado · demo"
                          : provider}
                    </Badge>
                  </div>
                  <h2>{name}</h2>
                  <p>
                    {i
                      ? "Proveedor alternativo autorizado de ejemplo."
                      : "Motor principal del mentor y la revisión de ejemplo."}
                  </p>
                  <div className="summary-rows">
                    <div>
                      <span>Conexión</span>
                      <strong>Sin conexión real</strong>
                    </div>
                    <div>
                      <span>Credenciales</span>
                      <strong>Se configuran en servidor</strong>
                    </div>
                  </div>
                  <Button
                    onClick={() => {
                      setProvider(
                        i
                          ? "Disponible"
                          : provider === "Disponible"
                            ? "En mantenimiento"
                            : "Disponible",
                      );
                      log("Estado de proveedor modificado en demostración");
                      notify("Escenario del proveedor actualizado");
                    }}
                  >
                    {i
                      ? "Probar alternativa simulada"
                      : provider === "Disponible"
                        ? "Simular mantenimiento"
                        : "Restablecer demo"}
                  </Button>
                </section>
              ))}
            </div>
            <section className="panel top-gap">
              <div className="panel-heading">
                <h2>Proveedores y agentes</h2>
                <Badge>Configuración de demostración</Badge>
              </div>
              <div className="form-grid">
                <label>
                  Escenario del proveedor
                  <select
                    value={provider}
                    onChange={(e) => {
                      setProvider(e.target.value);
                      log("Escenario de proveedor · " + e.target.value);
                    }}
                  >
                    {[
                      "Disponible",
                      "Tiempo de espera",
                      "En mantenimiento",
                      "Cuota agotada",
                    ].map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Presupuesto y uso
                  <input readOnly value="No hay consumo real de API" />
                </label>
              </div>
              <div className="agent-grid">
                {[
                  "Mentor",
                  "Juez de calidad",
                  "Juez de arquitectura",
                  "Árbitro",
                ].map((a) => (
                  <div key={a}>
                    <span className="app-icon small pale">
                      <Sparkles size={16} />
                    </span>
                    <strong>{a}</strong>
                    <Badge>Simulado</Badge>
                  </div>
                ))}
              </div>
              <div className="notice">
                <LockKeyhole size={18} />
                <p>
                  Retención de la demo: datos en este navegador hasta que los
                  elimines. No se envían consultas ni código a proveedores
                  externos.
                </p>
              </div>
              <Button
                onClick={() => {
                  navigate("Asistente IA");
                  ask("¿Cómo creo una rama de trabajo?");
                }}
              >
                Probar consulta sintética
              </Button>
            </section>
          </>
        )}
        {adminTab === "Actividad" && (
          <section className="panel">
            <div className="panel-heading">
              <div>
                <h2>Actividad del espacio</h2>
                <p>Registro local de publicaciones, módulos y decisiones.</p>
              </div>
              <Badge>{audit.length} eventos</Badge>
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
          <Badge tone="ai">TE DAMOS LA BIENVENIDA</Badge>
          <h1>Tu próximo capítulo comienza en {company}.</h1>
          <p>
            Lucía Fernández te invita a conocer el equipo y preparar tu primera
            contribución.
          </p>
          <div className="invitation-summary">
            <div>
              <GraduationCap size={20} />
              <span>Incorporación de ingeniería</span>
            </div>
            <div>
              <Clock3 size={20} />
              <span>5 módulos · 43 minutos · A tu ritmo</span>
            </div>
            <div>
              <Sparkles size={20} />
              <span>Un mentor con fuentes de tu empresa</span>
            </div>
          </div>
          <Button
            variant="primary"
            onClick={() => {
              setRole("Colaborador");
              setDone(0);
              setLesson(0);
              setAssigned(true);
              log("Invitación de demostración aceptada");
              navigate("Mi aprendizaje");
            }}
          >
            Aceptar y comenzar
          </Button>
          <p className="supporting">
            Recorrido de demostración · Reinicia el avance de esta ruta
          </p>
        </section>
      </div>
    );
  }
  return (
    <div className="app-shell">
      <a
        className="skip-link"
        href="#main"
        onClick={(e) => {
          e.preventDefault();
          mainRef.current?.focus();
        }}
      >
        Ir al contenido
      </a>
      {mobile && (
        <button
          tabIndex={-1}
          className="sidebar-scrim"
          aria-label="Cerrar navegación"
          onClick={() => setMobile(false)}
        />
      )}
      <aside
        ref={sidebarRef}
        className={"sidebar " + (mobile ? "open" : "")}
        aria-label="Barra lateral"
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
            <small>Espacio de trabajo</small>
          </span>
          <ChevronDown size={15} />
        </button>
        <span className="nav-label">PLATAFORMA</span>
        <nav aria-label="Navegación principal">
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
                <span>{r}</span>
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
          <strong>Conocimiento que conecta.</strong>
          <p>Aprende, consulta y construye con el contexto de tu equipo.</p>
        </div>
        <div className="sidebar-bottom">
          <button onClick={() => setModal("help")}>
            <CircleHelp size={18} />
            Ayuda y recursos
            <ExternalLink size={13} />
          </button>
          <div className="demo-label">
            <span className="status-dot" />
            Frontend de demostración
          </div>
        </div>
        <button className="sidebar-profile" onClick={() => setModal("profile")}>
          <span className="avatar">AM</span>
          <span>
            <strong>Ana Martínez</strong>
            <small>{role}</small>
          </span>
          <MoreHorizontal size={19} />
        </button>
      </aside>
      <div className="workspace" inert={mobile}>
        <header className="topbar">
          <div className="row">
            <button
              className="icon-btn menu-toggle"
              aria-label="Abrir navegación"
              aria-expanded={mobile}
              onClick={() => setMobile(!mobile)}
            >
              <Menu size={21} />
            </button>
            <span className="top-org">{company}</span>
            <ChevronRight size={14} />
            <strong>{route}</strong>
          </div>
          <div className="row top-actions">
            <button
              aria-label="Buscar en tu espacio"
              className="global-search"
              onClick={() => {
                setModal("search");
                setQuery("");
              }}
            >
              <Search size={16} />
              <span>Buscar en tu espacio</span>
              <kbd>Ctrl K</kbd>
            </button>
            <button
              className="icon-btn notification-btn"
              aria-label="Avisos"
              onClick={() => setModal("notifications")}
            >
              <Bell size={19} />
              <i />
            </button>
            <span className="top-divider" />
            <button
              className="avatar"
              aria-label="Abrir perfil"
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
                title="No tienes permiso para consultar este recurso"
                action={
                  <Button variant="primary" onClick={() => navigate("Inicio")}>
                    Volver a inicio
                  </Button>
                }
              >
                Consulta con el administrador si necesitas acceso.
              </Empty>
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
              NÓDICA <span>·</span> Enterprise Intelligence Platform
            </span>
            <span>
              <LockKeyhole size={12} />
              {company} · Datos sintéticos
            </span>
          </footer>
        </main>
      </div>
      {source && (
        <Modal title="Fuente documental" onClose={() => setSource(null)} wide>
          <div className="source-header">
            <span className="file-icon">
              <FileText size={25} />
            </span>
            <div>
              <h3>{source.title}</h3>
              <p>
                {company} · v{source.version}
              </p>
            </div>
            <Badge tone={source.status === "Publicado" ? "success" : "warning"}>
              {source.status}
            </Badge>
          </div>
          <dl className="source-metadata">
            <div>
              <dt>Ámbito</dt>
              <dd>{source.scope}</dd>
            </div>
            <div>
              <dt>Clasificación</dt>
              <dd>{source.classification}</dd>
            </div>
            <div>
              <dt>Responsable</dt>
              <dd>{source.owner}</dd>
            </div>
            <div>
              <dt>Última revisión</dt>
              <dd>{source.date}</dd>
            </div>
          </dl>
          {docs.find((d) => d.id === source.id)?.version !== source.version && (
            <div className="notice warning">
              <History size={18} />
              <p>
                Esta cita conserva una versión anterior. La biblioteca tiene una
                versión más reciente.
              </p>
            </div>
          )}
          <div className="source-body">
            <span className="eyebrow">CONTENIDO DE LA FUENTE</span>
            <p>{source.body}</p>
          </div>
          <div className="source-changes">
            <h3>Cambios de esta versión</h3>
            <p>{source.changes}</p>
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
                  ? "Restaurar como borrador"
                  : "Archivar"}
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
                    notify("Documento publicado y disponible para consultas");
                  }}
                >
                  Publicar documento
                </Button>
              )}
              {source.status === "Publicado" && (
                <Button
                  onClick={() => {
                    log("Reindexación simulada · " + source.title);
                    notify(
                      "Reindexación simulada completada. No hay un índice externo.",
                    );
                  }}
                >
                  <RotateCcw size={16} />
                  Reindexar demo
                </Button>
              )}
            </div>
          )}
        </Modal>
      )}
      {modal && (
        <Modal
          title={
            (
              {
                search: "Buscar en tu espacio",
                profile: "Tu perfil",
                workspace: "Tu organización",
                help: "Estamos para ayudarte",
                about: "Evidencia antes de decidir",
                memory: "Preferencias y memoria",
                notifications: "Avisos del espacio",
                invite: "Invitar a una persona",
                upload: "Añadir una fuente",
                clearChat: "Eliminar historial",
              } as Record<string, string>
            )[modal] || "NÓDICA"
          }
          onClose={() => setModal(null)}
          wide={modal === "upload"}
        >
          {modal === "search" && (
            <>
              <div className="input-with-icon">
                <Search size={19} />
                <input
                  autoFocus
                  placeholder="Busca una pantalla o documento…"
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
                      r.toLowerCase().includes(query.toLowerCase()),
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
                      {d.title}
                      <Badge>v{d.version}</Badge>
                    </button>
                  ))}
                {![...routes, "Reporte técnico"].some(
                  (r) =>
                    allowed(r) && r.toLowerCase().includes(query.toLowerCase()),
                ) &&
                  !visibleDocs.some((d) =>
                    d.title.toLowerCase().includes(query.toLowerCase()),
                  ) && (
                    <Empty icon={Search} title="Sin resultados">
                      Prueba con otra palabra.
                    </Empty>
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
              <label>
                Explorar como
                <select
                  value={role}
                  onChange={(e) => {
                    setRole(e.target.value as Role);
                    setModal(null);
                    navigate("Inicio");
                    notify("Vista de " + e.target.value + " activada");
                  }}
                >
                  {roles.map((r) => (
                    <option key={r}>{r}</option>
                  ))}
                </select>
              </label>
              <div className="notice">
                <Users size={18} />
                <p>
                  El selector permite comprobar los recorridos por rol. No
                  representa autenticación real.
                </p>
              </div>
            </>
          )}
          {modal === "workspace" && (
            <>
              <div className="company-preview">
                <span className="org-logo large">{company[0]}</span>
                <div>
                  <h3>{company}</h3>
                  <p>Tu organización de demostración</p>
                </div>
                <Check size={20} />
              </div>
              <div className="notice">
                <LockKeyhole size={18} />
                <p>
                  Esta demo contiene una única organización. Los permisos y el
                  aislamiento real se implementan en el servidor.
                </p>
              </div>
              {canManage && (
                <Button
                  onClick={() => {
                    setAdminTab("General");
                    navigate("Administración");
                  }}
                >
                  Configurar espacio
                </Button>
              )}
            </>
          )}
          {modal === "help" && (
            <>
              <span className="app-icon pale">
                <CircleHelp size={24} />
              </span>
              <h3 className="top-gap">Consulta con tu responsable</h3>
              <p>Lucía Fernández · Líder técnico de Ingeniería</p>
              <div className="notice info">
                <MessageSquare size={19} />
                <p>
                  Puedes pedir ayuda con tu ruta, accesos o una política que no
                  cubra tu caso. Este prototipo no envía mensajes.
                </p>
              </div>
              <Button
                onClick={() => {
                  setModal(null);
                  navigate("Documentos");
                }}
              >
                <BookOpen size={16} />
                Consultar biblioteca
              </Button>
            </>
          )}
          {modal === "about" && (
            <>
              <p>
                NÓDICA conecta aprendizaje, conocimiento y revisión de código en
                un único espacio.
              </p>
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
                      <h3>{t}</h3>
                      <p>{d}</p>
                    </section>
                  </div>
                ))}
              </div>
              <Badge>Frontend con datos simulados</Badge>
            </>
          )}
          {modal === "memory" && (
            <>
              <p>
                Guarda una preferencia para esta demostración. Su alcance es
                este navegador y su finalidad es recordar cómo prefieres recibir
                la información.
              </p>
              <label>
                Tu preferencia
                <textarea
                  maxLength={200}
                  value={draftPreference}
                  onChange={(e) => setDraftPreference(e.target.value)}
                  placeholder="Por ejemplo: prefiero explicaciones breves con ejemplos."
                />
              </label>
              <div className="notice">
                <LockKeyhole size={18} />
                <p>
                  No se envía a un modelo. Puedes eliminarla en cualquier
                  momento.
                </p>
              </div>
              <div className="row">
                <Button
                  variant="primary"
                  onClick={() => {
                    setPreference(draftPreference);
                    setModal(null);
                    notify("Preferencia guardada localmente");
                  }}
                >
                  Guardar preferencia
                </Button>
                <Button
                  disabled={!preference}
                  onClick={() => {
                    setPreference("");
                    setDraftPreference("");
                    notify("Preferencia eliminada");
                  }}
                >
                  Eliminar
                </Button>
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
                  <strong>Tu conocimiento está actualizado</strong>
                  <p>Consulta la última versión de la guía de ingeniería.</p>
                </div>
              </div>
              {published.find((d) => d.id === "engineering") && (
                <Button
                  onClick={() => {
                    setModal(null);
                    openSource(published.find((d) => d.id === "engineering")!);
                  }}
                >
                  Ver guía de ingeniería
                </Button>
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
                log("Invitación local creada · " + inviteEmail);
                setInviteEmail("");
                setModal(null);
                notify("Invitación guardada. No se envió ningún correo.");
              }}
            >
              <label>
                Correo de la persona
                <input
                  type="email"
                  required
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="nombre@empresa.com"
                />
              </label>
              <label>
                Rol
                <select
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value as Role)}
                >
                  {roles.map((r) => (
                    <option key={r}>{r}</option>
                  ))}
                </select>
              </label>
              <p className="supporting">
                Organización: {company}. Invitación local de demostración.
              </p>
              <div className="modal-actions">
                <Button type="submit" variant="primary">
                  Crear invitación de demo
                </Button>
              </div>
            </form>
          )}
          {modal === "upload" && (
            <>
              <p>
                Añade un archivo de texto y revisa sus metadatos antes de
                publicarlo. No se enviará a un servidor.
              </p>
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
                <strong>Arrastra tu documento o selecciónalo</strong>
                <span>TXT o Markdown · Máximo 2 MB</span>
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
                    <label>
                      Título
                      <input
                        required
                        value={docDraft.title}
                        onChange={(e) =>
                          setDocDraft({ ...docDraft, title: e.target.value })
                        }
                      />
                    </label>
                    <label>
                      Responsable
                      <input
                        required
                        value={docDraft.owner}
                        onChange={(e) =>
                          setDocDraft({ ...docDraft, owner: e.target.value })
                        }
                      />
                    </label>
                    <label>
                      Clasificación
                      <select
                        value={docDraft.classification}
                        onChange={(e) =>
                          setDocDraft({
                            ...docDraft,
                            classification: e.target.value,
                          })
                        }
                      >
                        <option>Interno</option>
                        <option>Confidencial</option>
                      </select>
                    </label>
                    <label>
                      Ámbito
                      <select
                        value={docDraft.scope}
                        onChange={(e) =>
                          setDocDraft({ ...docDraft, scope: e.target.value })
                        }
                      >
                        <option>Ingeniería</option>
                        <option>Toda la empresa</option>
                      </select>
                    </label>
                  </div>
                  <div className="modal-actions">
                    <Button type="submit" variant="primary">
                      Guardar borrador
                    </Button>
                  </div>
                </form>
              )}
            </>
          )}
          {modal === "clearChat" && (
            <>
              <p>
                Se eliminarán las consultas y sus respuestas guardadas en este
                navegador.
              </p>
              <div className="modal-actions">
                <Button onClick={() => setModal(null)}>
                  Conservar historial
                </Button>
                <Button
                  variant="destructive"
                  onClick={() => {
                    setMessages([]);
                    setSelectedChat(null);
                    setModal(null);
                    notify("Historial eliminado");
                  }}
                >
                  Eliminar historial
                </Button>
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
