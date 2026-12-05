export type Role =
  "Administrador" | "Colaborador" | "Desarrollador" | "Líder técnico";
export type Doc = {
  id: string;
  title: string;
  version: string;
  classification: string;
  owner: string;
  scope: string;
  date: string;
  status: "Publicado" | "Borrador" | "Archivado";
  body: string;
  changes: string;
};
export const initialDocs: Doc[] = [
  {
    id: "engineering",
    title: "Guía de ingeniería",
    version: "1.2",
    classification: "Interno",
    owner: "Lucía Fernández",
    scope: "Ingeniería",
    date: "19 nov 2026",
    status: "Publicado",
    body: "Crea ramas de funcionalidad desde main actualizado con el prefijo feature/. Antes de integrar, abre una solicitud de cambios y solicita la aprobación de un líder técnico. Cada cambio debe incluir pruebas de los casos límite. Nunca incluyas credenciales en el repositorio.",
    changes: "Se añade la convención de ramas y revisión de casos límite.",
  },
  {
    id: "welcome",
    title: "Manual de incorporación",
    version: "1.0",
    classification: "Interno",
    owner: "Ana Martínez",
    scope: "Toda la empresa",
    date: "18 nov 2026",
    status: "Publicado",
    body: "Tu incorporación se organiza en cinco módulos: bienvenida, herramientas, políticas, proceso de entrega y una actividad final. Tu responsable te ayudará con los accesos. Utiliza únicamente las herramientas aprobadas por la organización.",
    changes: "Primera publicación del programa de incorporación.",
  },
  {
    id: "security",
    title: "Política de seguridad",
    version: "2.0",
    classification: "Confidencial",
    owner: "Carlos Rivera",
    scope: "Ingeniería",
    date: "17 nov 2026",
    status: "Publicado",
    body: "Las credenciales se almacenan en el gestor de secretos autorizado. No compartas claves en código, documentos o conversaciones. Solicita acceso mediante tu responsable. Los incidentes se comunican al equipo de seguridad.",
    changes: "Actualización de la gestión de credenciales.",
  },
  {
    id: "delivery",
    title: "Proceso de entrega continua",
    version: "0.1",
    classification: "Interno",
    owner: "Lucía Fernández",
    scope: "Ingeniería",
    date: "19 nov 2026",
    status: "Borrador",
    body: "Propuesta de flujo de entrega en revisión. Pendiente de aprobación del responsable.",
    changes: "Borrador inicial; no utilizable como fuente del asistente.",
  },
];
export const lessons = [
  {
    title: "Bienvenida a Horizonte",
    time: "5 min",
    description:
      "Conoce a tu equipo, los recursos disponibles y el propósito de este espacio de trabajo.",
    body: "Horizonte Labs construye herramientas digitales con equipos de producto, diseño e ingeniería. Este espacio reúne el conocimiento aprobado de la empresa. Tu responsable es Lucía Fernández; puedes acudir a ella cuando una instrucción no esté cubierta por las fuentes.",
    question: "¿Qué debes hacer si no encuentras una instrucción aprobada?",
    options: [
      "Suponer el procedimiento más habitual",
      "Consultar a tu responsable",
      "Usar cualquier documento de internet",
    ],
    correct: 1,
    source: "welcome",
  },
  {
    title: "Tus herramientas de trabajo",
    time: "8 min",
    description:
      "Prepara tu entorno y revisa las herramientas autorizadas para colaborar.",
    body: "Usa el repositorio de ingeniería de Horizonte Labs y solicita los accesos a tu responsable. Mantén las credenciales en el gestor de secretos autorizado. Nunca las guardes en código ni las compartas en conversaciones.",
    question: "¿Dónde deben guardarse las credenciales?",
    options: [
      "En el README del proyecto",
      "En una conversación del equipo",
      "En el gestor de secretos autorizado",
    ],
    correct: 2,
    source: "security",
  },
  {
    title: "Políticas de ingeniería",
    time: "10 min",
    description:
      "Aprende las convenciones que mantienen nuestro código claro y revisable.",
    body: "Crea ramas desde main actualizado y utiliza el prefijo feature/ para nuevas funcionalidades. Cada cambio necesita pruebas para los casos límite y aprobación de un líder técnico antes de integrarse.",
    question: "¿Qué nombre sigue la convención de funcionalidades?",
    options: ["feature/nuevo-panel", "cambio-final", "main-copia"],
    correct: 0,
    source: "engineering",
  },
  {
    title: "Del cambio a la entrega",
    time: "8 min",
    description:
      "Recorre el proceso de revisión y aprobación de una contribución.",
    body: "Antes de integrar un cambio, abre una solicitud de cambios, explica su propósito y adjunta las pruebas. Solicita la revisión de un líder técnico. Una sugerencia del asistente no sustituye su aprobación.",
    question: "¿Quién debe aprobar la integración?",
    options: [
      "El asistente automáticamente",
      "El autor sin revisión",
      "Un líder técnico",
    ],
    correct: 2,
    source: "engineering",
  },
  {
    title: "Tu primera contribución",
    time: "12 min",
    description: "Verifica lo aprendido antes de preparar tu primer cambio.",
    body: "Prepara una rama feature/, implementa un cambio pequeño, cubre sus casos límite y solicita revisión. Si una política no responde a tu situación, consulta con tu responsable antes de continuar.",
    question: "¿Qué debe incluir tu primera contribución?",
    options: [
      "Solo el código final",
      "Rama, pruebas y solicitud de revisión",
      "Una aprobación automática de IA",
    ],
    correct: 1,
    source: "engineering",
  },
];
export const codeFiles: Record<string, string> = {
  "src/utils/metrics.ts":
    "export function average(values: number[]): number {\n  const total = values.reduce((a, b) => a + b, 0)\n  return total / values.length\n}\n\nexport function sum(values: number[]): number {\n  return values.reduce((a, b) => a + b, 0)\n}",
  "src/utils/metrics.test.ts":
    "import { average } from './metrics'\n\ndescribe('average', () => {\n  it('calculates the average', () => {\n    expect(average([2, 4, 6])).toBe(4)\n  })\n})",
  "README.md":
    "# Horizonte · Metrics\n\nRepositorio sintético de demostración.\nFunciones de métricas para el equipo de ingeniería.\n\nLa conducta esperada para listas vacías está pendiente de definir.",
};
export const initialUsers = [
  {
    name: "Ana Martínez",
    email: "ana@horizonte.example",
    role: "Administrador" as Role,
    status: "Activo",
  },
  {
    name: "Lucía Fernández",
    email: "lucia@horizonte.example",
    role: "Líder técnico" as Role,
    status: "Activo",
  },
  {
    name: "Diego Torres",
    email: "diego@horizonte.example",
    role: "Desarrollador" as Role,
    status: "Activo",
  },
  {
    name: "Sofía López",
    email: "sofia@horizonte.example",
    role: "Colaborador" as Role,
    status: "Invitado",
  },
];
