/**
 * Turns /api/plan-itinerary failures into short messages in the visitor's language.
 *
 * The server answers every planner error with a stable `code` (see server.ts and
 * plannerErrors.ts) and an English `error` meant for developers. The UI should not
 * show that raw text to a Turkish or Kurdish visitor, so it maps the code here.
 * Kept free of React imports so it can be unit-tested directly.
 */
import type { LanguageCode } from '../types/index.ts';

type Messages = Record<LanguageCode, string>;

const MESSAGES: Record<string, Messages> = {
  RATE_LIMITED: {
    tr: 'Kısa sürede çok fazla plan istendi. Lütfen biraz bekleyip tekrar deneyin.',
    en: 'Too many plan requests in a short time. Please wait a moment and try again.',
    ku: 'Di demeke kurt de gelek plan hatin xwestin. Ji kerema xwe hinekî bisekinin û dîsa biceribînin.',
  },
  UPSTREAM_RATE_LIMITED: {
    tr: 'AI servisi şu an yoğun. Birkaç dakika sonra tekrar deneyin.',
    en: 'The AI service is busy right now. Try again in a few minutes.',
    ku: 'Servîsa AI niha mijûl e. Piştî çend deqeyan dîsa biceribînin.',
  },
  UPSTREAM_TIMEOUT: {
    tr: 'AI planlayıcı zamanında yanıt vermedi. Tekrar deneyin ya da hazır şablonu kullanın.',
    en: 'The AI planner did not answer in time. Try again or use the ready-made template.',
    ku: 'Plansaziya AI di wextê xwe de bersiv neda. Dîsa biceribînin an şablona amade bikar bînin.',
  },
  API_KEY_MISSING: {
    tr: 'AI planlayıcı bu sunucuda yapılandırılmamış. Hazır şablon planı kullanabilirsiniz.',
    en: 'The AI planner is not configured on this server. You can use the ready-made template plan.',
    ku: 'Plansaziya AI li ser vê serverê nehatiye mîhengkirin. Hûn dikarin plana şablonê bikar bînin.',
  },
  UPSTREAM_AUTH_FAILED: {
    tr: 'AI planlayıcı şu an kullanılamıyor. Hazır şablon planı kullanabilirsiniz.',
    en: 'The AI planner is unavailable right now. You can use the ready-made template plan.',
    ku: 'Plansaziya AI niha ne berdest e. Hûn dikarin plana şablonê bikar bînin.',
  },
  NO_STOPS: {
    tr: 'AI seçtiğiniz ilgi alanları için geçerli bir durak bulamadı. Farklı ilgi alanları seçip tekrar deneyin.',
    en: 'The AI found no valid stops for your interests. Pick different interests and try again.',
    ku: 'AI ji bo eleqeyên we cihekî derbasdar nedît. Eleqeyên din hilbijêrin û dîsa biceribînin.',
  },
  NO_PLACES: {
    tr: 'Plan için gönderilecek yer listesi boş.',
    en: 'The list of places to plan with is empty.',
    ku: 'Lîsteya cihan a ji bo planê vala ye.',
  },
};

const FALLBACK: Messages = {
  tr: 'Akıllı plan oluşturulamadı. Aşağıdaki hazır şablon planı kullanabilirsiniz.',
  en: 'The smart plan could not be created. You can use the ready-made template plan below.',
  ku: 'Plana jîr nehat çêkirin. Hûn dikarin plana şablonê ya li jêr bikar bînin.',
};

/**
 * Localized message for a failed planner call.
 *
 * @param code   stable `code` from the JSON body, if the body was JSON at all
 * @param lang   the visitor's UI language
 * @param status HTTP status, appended for unknown codes so bug reports stay useful
 */
export function plannerErrorMessage(
  code: string | undefined,
  lang: LanguageCode,
  status?: number,
): string {
  const known = code ? MESSAGES[code] : undefined;
  if (known) return known[lang];
  const suffix = status ? ` (HTTP ${status})` : '';
  return FALLBACK[lang] + suffix;
}

/** Codes that have a dedicated message (exposed for tests). */
export const KNOWN_PLANNER_ERROR_CODES = Object.keys(MESSAGES);

/**
 * Reads a planner response body without throwing: a proxy or crashed server can
 * answer with HTML, which `res.json()` would turn into an unhelpful SyntaxError.
 */
export async function readJsonBody<T>(res: { text(): Promise<string> }): Promise<T | null> {
  try {
    const text = await res.text();
    const parsed: unknown = JSON.parse(text);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? (parsed as T) : null;
  } catch {
    return null;
  }
}
