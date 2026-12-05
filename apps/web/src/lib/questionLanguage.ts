export type QuestionLanguage = "es" | "en";

const spanishWords = new Set([
  "como", "que", "cual", "cuales", "donde", "cuando", "quien", "por", "para", "una", "unos",
  "los", "las", "del", "con", "sin", "debo", "puedo", "quiero", "necesito", "explica",
  "explicame", "solicitar", "solicito", "permisos", "empleado", "empresa", "documentos",
  "autorizados", "politica", "rama", "crear", "pasos", "fuentes", "aprobacion", "acceso", "seguridad",
]);
const englishWords = new Set([
  "how", "what", "which", "where", "when", "who", "why", "please", "the", "with", "without",
  "should", "could", "would", "need", "want", "explain", "create", "branch", "steps", "from",
  "using", "only", "request", "permissions", "employee", "company", "documents", "approved",
  "policy", "sources", "access", "security", "help", "first", "can", "does", "for", "this",
]);

/** Only block clear mismatches. Names, code and short/ambiguous queries pass through. */
export function detectQuestionLanguage(value: string): QuestionLanguage | null {
  const words = (value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").match(/[a-z]+/g) ?? []);
  const spanish = words.filter((word) => spanishWords.has(word)).length;
  const english = words.filter((word) => englishWords.has(word)).length;
  if (spanish >= 2 && spanish >= english + 2) return "es";
  if (english >= 2 && english >= spanish + 2) return "en";
  return null;
}
