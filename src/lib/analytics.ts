/**
 * Google Analytics 4 helper (Privacy-Safe)
 *
 * ポリシー:
 * - 性格診断の個別回答、Big5性格スコア、個人を特定できる情報は一切送信しない。
 * - /result/?O=...&C=...&E=...&A=...&N=... のスコア系クエリを page_path / page_location から必ず除外する。
 * - note_click は外部遷移としてのみ計測し、購入(purchase)として集計しない。
 * - 本番ビルド時は NEXT_PUBLIC_GA_ID 未設定でも公式測定ID (G-YZTC6F541R) をフォールバック使用する。
 *   ローカル開発 (NODE_ENV !== "production") で NEXT_PUBLIC_GA_ID 未設定なら送信しない。
 */

const PRODUCTION_FALLBACK_GA_ID = "G-YZTC6F541R";

export const GA_ID =
  process.env.NEXT_PUBLIC_GA_ID ||
  (process.env.NODE_ENV === "production" ? PRODUCTION_FALLBACK_GA_ID : "");

export const GA_ENABLED = !!GA_ID;

type GtagFn = (
  command: string,
  action: string,
  params?: Record<string, unknown>
) => void;

declare global {
  interface Window {
    gtag?: GtagFn;
    dataLayer?: unknown[];
  }
}

/**
 * gtag/js の読み込み完了前に発火したイベントも取りこぼさないよう、
 * dataLayer キューを保証する（Google公式スニペット準拠）。
 */
function ensureGtag(): GtagFn | null {
  if (!GA_ENABLED || typeof window === "undefined") return null;
  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag !== "function") {
    window.gtag = function gtagFallback() {
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer?.push(arguments);
    };
  }
  return window.gtag;
}

/**
 * URLクエリから utm_* のみを残し、Big5スコア(O/C/E/A/N)やcode等の診断パラメータを除外する。
 */
export function sanitizeSearchQuery(
  search: string | URLSearchParams | null | undefined
): string {
  if (!search) return "";
  const input =
    typeof search === "string"
      ? new URLSearchParams(search.startsWith("?") ? search.slice(1) : search)
      : new URLSearchParams(search.toString());
  const safe = new URLSearchParams();
  for (const [key, value] of input.entries()) {
    if (key.toLowerCase().startsWith("utm_")) {
      safe.set(key, value);
    }
  }
  const qs = safe.toString();
  return qs ? `?${qs}` : "";
}

/**
 * Big5スコアを除いた安全な page_location を生成する。
 */
export function getSanitizedPageLocation(
  pathname?: string,
  search?: string | URLSearchParams | null
): string {
  if (typeof window === "undefined") return "";
  const path = pathname ?? window.location.pathname;
  const qs = sanitizeSearchQuery(
    search !== undefined ? search : window.location.search
  );
  return `${window.location.origin}${path}${qs}`;
}

/**
 * 安全なページビュー送信（スコア系クエリを確実に除外）
 */
export function pageview(
  pathname: string,
  search?: string | URLSearchParams | null
) {
  const gtag = ensureGtag();
  if (!gtag) return;
  const qs = sanitizeSearchQuery(search);
  const safePath = `${pathname}${qs}`;
  gtag("event", "page_view", {
    page_path: safePath,
    page_location: getSanitizedPageLocation(pathname, search),
  });
}

/**
 * カスタムイベント送信（全イベントにスコア除外済みの page_location を付与）
 */
export function event(name: string, params?: Record<string, unknown>) {
  const gtag = ensureGtag();
  if (!gtag) return;
  gtag("event", name, {
    page_location: getSanitizedPageLocation(),
    ...params,
  });
}

// ============================================================
// 必須11イベント（プライバシー配慮版）
// diagnosis_start / diagnosis_q10 / diagnosis_q20 / diagnosis_q30 /
// diagnosis_q40 / diagnosis_complete / result_image_save /
// share_click / note_click / compatibility_click / retry_diagnosis
// ============================================================

export type DiagnosisMode = "quick" | "full";
export type NoteArticleKind =
  | "type_article"
  | "compatibility_map"
  | "love_guide";

export const trackDiagnosisStart = (mode: DiagnosisMode = "full") =>
  event("diagnosis_start", { mode });

export const trackDiagnosisMilestone = (
  questionNumber: number,
  mode: DiagnosisMode = "full"
) => {
  if (mode !== "full") return;
  const map: Record<number, string> = {
    10: "diagnosis_q10",
    20: "diagnosis_q20",
    30: "diagnosis_q30",
    40: "diagnosis_q40",
  };
  const eventName = map[questionNumber];
  if (eventName) {
    event(eventName, { mode, step: questionNumber });
  }
};

export const trackDiagnosisComplete = (mode: DiagnosisMode = "full") =>
  event("diagnosis_complete", { mode });

export const trackResultImageSave = (mode: DiagnosisMode = "full") =>
  event("result_image_save", { mode });

export const trackShare = (
  platform: "x" | "line" | "copy",
  placement: "result" | "gallery" = "result"
) => event("share_click", { platform, placement });

export const trackNoteClick = (
  article: NoteArticleKind | string,
  source: "result" | "gallery" | "gallery_own"
) => {
  // タイプコード等の性格情報を送らず、記事種別カテゴリに正規化する
  const normalizedArticle: NoteArticleKind =
    article === "U1" || article === "compatibility_map"
      ? "compatibility_map"
      : article === "U2" || article === "love_guide"
        ? "love_guide"
        : "type_article";
  event("note_click", { article: normalizedArticle, source });
};

export const trackCompatibilityClick = (
  placement:
    | "result_free_compat"
    | "result_free_good"
    | "result_free_bad"
    | "result_note_card"
    | "gallery_good"
    | "gallery_bad"
    | "gallery_note_card"
) => event("compatibility_click", { placement });

export const trackRetryDiagnosis = (mode: DiagnosisMode = "full") =>
  event("retry_diagnosis", { mode });

// ============================================================
// 後方互換ヘルパー（性格スコア・タイプコードは送信しない）
// ============================================================

export const trackQuizStart = () => trackDiagnosisStart("full");

export const trackQuizComplete = () => trackDiagnosisComplete("full");

export const trackDiagnosisStarted = (mode: DiagnosisMode) =>
  trackDiagnosisStart(mode);

export const trackDiagnosisCompleted = (mode: DiagnosisMode) =>
  trackDiagnosisComplete(mode);

export const trackQuestionAnswered = (
  mode: DiagnosisMode,
  questionNumber: number
) => {
  trackDiagnosisMilestone(questionNumber, mode);
};

export const trackGalleryOpen = (source: "home" | "result" | "direct") =>
  event("gallery_open", { source });

export const trackGalleryTypeView = (isOwn?: boolean) =>
  event("gallery_type_view", { is_own: !!isOwn });

export const trackResultView = () => event("result_view");
