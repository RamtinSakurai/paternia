"use client";

import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Suspense, useEffect, useRef, useState } from "react";
import type { Scores } from "@/lib/diagnosis";
import { getTypeCode, getTypeProfile } from "@/lib/diagnosis";
import { getCompatibility } from "@/lib/compatibility";
import { UNIVERSAL_ARTICLES } from "@/data/type-profiles";
import { AXIS_LABELS, type Axis } from "@/data/questions";
import PatternCanvas from "@/components/PatternCanvas";
import MiniPatternCanvas from "@/components/MiniPatternCanvas";
import HoroscopeFrame from "@/components/HoroscopeFrame";
import ScoreBar from "@/components/ScoreBar";
import Big5Summary from "@/components/Big5Summary";
import {
  trackShare,
  trackResultView,
  trackNoteClick,
  trackResultImageSave,
  trackCompatibilityClick,
  trackRetryDiagnosis,
} from "@/lib/analytics";

function ResultContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  // If the URL has no scores at all, redirect to quiz
  const hasAnyScore =
    searchParams.has("O") ||
    searchParams.has("C") ||
    searchParams.has("E") ||
    searchParams.has("A") ||
    searchParams.has("N");

  const scores: Scores = {
    O: parseFloat(searchParams.get("O") || "0.5"),
    C: parseFloat(searchParams.get("C") || "0.5"),
    E: parseFloat(searchParams.get("E") || "0.5"),
    A: parseFloat(searchParams.get("A") || "0.5"),
    N: parseFloat(searchParams.get("N") || "0.5"),
  };

  const code = searchParams.get("code") || getTypeCode(scores);
  const profile = getTypeProfile(scores);
  const { good: goodMatches, bad: badMatches } = getCompatibility(profile);
  const isQuick = searchParams.get("mode") === "quick";

  const axes: Axis[] = ["O", "C", "E", "A", "N"];
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);
  const patternCanvasRef = useRef<HTMLCanvasElement>(null);

  // Redirect to quiz if accessed without scores + track view
  useEffect(() => {
    if (!hasAnyScore) {
      router.replace("/quiz/");
    } else {
      trackResultView();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasAnyScore]);

  if (!hasAnyScore) {
    return null;
  }

  const shareText = `模様診断: ${profile.name}\n${profile.catchCopy}\n\n#模様診断 #Big5`;

  const handleSaveImage = () => {
    const srcCanvas = patternCanvasRef.current;
    if (!srcCanvas) return;

    trackResultImageSave(isQuick ? "quick" : "full");

    try {
      const cardSize = 1080;
      const out = document.createElement("canvas");
      out.width = cardSize;
      out.height = cardSize;
      const ctx = out.getContext("2d");
      if (!ctx) return;

      // Warm Night background (Atlas palette)
      ctx.fillStyle = "#0f0a18";
      ctx.fillRect(0, 0, cardSize, cardSize);

      // Subtle ambient radial glow
      const glow = ctx.createRadialGradient(
        cardSize / 2,
        cardSize * 0.42,
        60,
        cardSize / 2,
        cardSize * 0.42,
        460
      );
      glow.addColorStop(0, "rgba(216, 187, 137, 0.14)");
      glow.addColorStop(1, "rgba(15, 10, 24, 0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, cardSize, cardSize);

      // Header wordmark
      ctx.fillStyle = "#ead1a0";
      ctx.font = "500 34px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText("p a t e r n i a", cardSize / 2, 92);

      // Pattern circle
      const artSize = 520;
      const artX = (cardSize - artSize) / 2;
      const artY = 148;
      const cx = cardSize / 2;
      const cy = artY + artSize / 2;

      // Outer & inner horoscope gold rings
      ctx.strokeStyle = "rgba(216, 187, 137, 0.75)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, artSize / 2 + 26, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = "rgba(216, 187, 137, 0.35)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx, cy, artSize / 2 + 10, 0, Math.PI * 2);
      ctx.stroke();

      // Clipped circular pattern
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, artSize / 2, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(srcCanvas, artX, artY, artSize, artSize);
      ctx.restore();

      // Type metadata
      ctx.fillStyle = "#d8bb89";
      ctx.font = "600 28px sans-serif";
      ctx.fillText(profile.code, cardSize / 2, 760);

      ctx.fillStyle = "#ebe3e8";
      ctx.font = "500 54px serif";
      ctx.fillText(profile.name, cardSize / 2, 836);

      ctx.fillStyle = "#b8a5c4";
      ctx.font = "400 26px sans-serif";
      ctx.fillText(profile.catchCopy, cardSize / 2, 898);

      ctx.fillStyle = "rgba(122, 109, 136, 0.9)";
      ctx.font = "400 22px sans-serif";
      ctx.fillText("Big Five Personality Atlas  ·  paternia", cardSize / 2, 1010);

      const dataUrl = out.toDataURL("image/png");
      const link = document.createElement("a");
      link.download = `paternia-${profile.code.toLowerCase()}.png`;
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      setSaved(true);
      setTimeout(() => setSaved(false), 2200);
    } catch {
      // Fallback: save raw canvas if composition fails
      try {
        const link = document.createElement("a");
        link.download = `paternia-${profile.code.toLowerCase()}.png`;
        link.href = srcCanvas.toDataURL("image/png");
        link.click();
        setSaved(true);
        setTimeout(() => setSaved(false), 2200);
      } catch {
        // ignore
      }
    }
  };

  const handleShareX = () => {
    trackShare("x", "result");
    const url = window.location.href;
    const text = encodeURIComponent(shareText);
    const shareUrl = encodeURIComponent(url);
    window.open(
      `https://twitter.com/intent/tweet?text=${text}&url=${shareUrl}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  const handleShareLine = () => {
    trackShare("line", "result");
    const url = window.location.href;
    const text = encodeURIComponent(`${shareText}\n${url}`);
    window.open(
      `https://social-plugins.line.me/lineit/share?url=${encodeURIComponent(url)}&text=${text}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  const handleCopy = async () => {
    trackShare("copy", "result");
    try {
      await navigator.clipboard.writeText(`${shareText}\n${window.location.href}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleRestart = () => {
    trackRetryDiagnosis(isQuick ? "quick" : "full");
    try {
      sessionStorage.removeItem("moyou_quiz_progress");
      sessionStorage.removeItem("moyou_quick_progress");
    } catch {
      // ignore
    }
    router.push("/quiz/");
  };

  return (
    <div className="min-h-dvh flex flex-col px-5 pt-5 pb-16">
      {/* Top nav */}
      <div className="flex items-center justify-between mb-4">
        <Link
          href="/"
          className="text-accent/80 hover:text-accent transition-colors text-[15px] tracking-[0.08em] lowercase"
          style={{ fontFamily: "var(--font-fredoka)" }}
          aria-label="トップへ"
        >
          paternia
        </Link>
        <Link
          href="/gallery/"
          className="text-[11px] text-text-muted hover:text-accent transition-colors tracking-wider"
          style={{ fontFamily: "var(--font-fredoka)" }}
        >
          GALLERY →
        </Link>
      </div>

      {/* Quick→Full 誘導 (QUICK版で診断した人にだけ表示) */}
      {isQuick && (
        <div className="flex justify-center mb-5 animate-fade-up">
          <Link
            href="/quiz/"
            className="text-[11px] text-text-muted hover:text-accent transition-colors px-4 py-1.5 rounded-full bg-accent/10 border border-accent/20 hover:border-accent/40"
            style={{ fontFamily: "var(--font-kiwi-maru)" }}
          >
            QUICK版の結果です ・ <span className="text-accent">45問で詳しく診断する →</span>
          </Link>
        </div>
      )}

      {/* Section 1: Pattern Art + Type Name + Catch Copy */}
      <section className="flex flex-col items-center gap-5 mb-12 animate-fade-up">
        <p
          className="text-[11px] tracking-[0.25em] text-text-muted"
          style={{ fontFamily: "var(--font-fredoka)" }}
        >
          YOUR PATTERN
        </p>

        <HoroscopeFrame
          size={300}
          variant="detail"
          aspect={[scores.O, scores.C, scores.E, scores.A, scores.N]}
        >
          <PatternCanvas scores={scores} size={256} canvasRef={patternCanvasRef} />
        </HoroscopeFrame>

        <div className="text-center">
          <p
            className="text-xs text-accent/80 tracking-[0.3em] mb-1"
            style={{ fontFamily: "var(--font-fredoka)" }}
          >
            {profile.code}
          </p>
          <p className="text-[10px] text-text-muted/60 tracking-wider mb-2">
            {AXIS_LABELS[profile.primaryAxis]} × {AXIS_LABELS[profile.secondaryAxis]}
          </p>
          <h1
            className="text-[26px] font-medium mb-3"
            style={{ fontFamily: "var(--font-kiwi-maru)" }}
          >
            {profile.name}
          </h1>
          <p className="text-[13px] text-text-muted leading-[1.8] max-w-[300px] px-3">
            {profile.catchCopy}
          </p>
          <div className="mt-5 flex items-center justify-center gap-2.5 flex-wrap">
            <button
              type="button"
              onClick={handleSaveImage}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-accent/15 border border-accent/40 text-[12px] text-accent hover:bg-accent/25 hover:border-accent/70 active:scale-[0.97] transition-all"
              style={{ fontFamily: "var(--font-kiwi-maru)" }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              <span>{saved ? "画像を保存しました" : "模様画像を保存"}</span>
            </button>
            <Link
              href={`/gallery/${profile.code}/`}
              onClick={() => trackCompatibilityClick("result_free_compat")}
              className="inline-flex items-center gap-1 px-4 py-2 rounded-full bg-bg-card border border-border text-[12px] text-text-muted hover:text-accent hover:border-accent/40 active:scale-[0.97] transition-all"
              style={{ fontFamily: "var(--font-kiwi-maru)" }}
            >
              相性（◎/△）を見る →
            </Link>
          </div>
        </div>
      </section>

      {/* Divider */}
      <div className="w-12 h-px bg-border mx-auto mb-10" />

      {/* Section 2: Personality Summary (moved up: before Big5) */}
      <section className="mb-12 animate-fade-up stagger-2">
        <h2
          className="text-sm tracking-[0.2em] text-text-muted mb-6 text-center"
          style={{ fontFamily: "var(--font-fredoka)" }}
        >
          YOUR PERSONALITY
        </h2>

        <div className="p-5 rounded-2xl bg-bg-card border border-border">
          <p className="text-[14px] leading-[1.9]">{profile.summary}</p>
        </div>
      </section>

      {/* Divider */}
      <div className="w-12 h-px bg-border mx-auto mb-10" />

      {/* Section 3: Big5 Scores */}
      <section className="mb-12">
        <h2
          className="text-sm tracking-[0.2em] text-text-muted mb-5 text-center animate-fade-up"
          style={{ fontFamily: "var(--font-fredoka)" }}
        >
          BIG FIVE SCORES
        </h2>

        {/* At-a-glance summary -- all 5 axes visible without scrolling */}
        <div className="animate-fade-up mb-6">
          <Big5Summary scores={scores} />
        </div>

        {/* Detailed cards with 豆知識 */}
        <p className="text-[11px] text-text-muted/70 text-center mb-4 tracking-wider animate-fade-up">
          ── 詳しく見る ──
        </p>
        <div className="flex flex-col gap-6">
          {axes.map((axis, i) => (
            <ScoreBar
              key={axis}
              axis={axis}
              score={scores[axis]}
              delay={i * 120}
            />
          ))}
        </div>
      </section>

      {/* Section 4: note deep-dive CTA — placed directly below Big5 scores */}
      {profile.noteUrl && (
        <section className="mb-12 animate-fade-up stagger-3">
          <h2
            className="text-sm tracking-[0.2em] text-text-muted mb-4 text-center"
            style={{ fontFamily: "var(--font-fredoka)" }}
          >
            MORE ABOUT YOU
          </h2>
          <a
            href={profile.noteUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackNoteClick("type_article", "result")}
            className="block p-5 rounded-2xl bg-gradient-to-br from-accent/15 via-bg-card to-bg-card
                       border border-accent/40 hover:border-accent/80 active:scale-[0.98]
                       transition-all"
          >
            <div className="flex items-center justify-between gap-2 mb-3">
              <p
                className="text-[10px] text-accent/80 tracking-[0.25em]"
                style={{ fontFamily: "var(--font-fredoka)" }}
              >
                READ DEEPER  ·  note
              </p>
              <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-accent/15 border border-accent/40 text-accent font-medium whitespace-nowrap">
                有料note · ¥{(profile.notePrice ?? 600).toLocaleString()}
              </span>
            </div>
            <p
              className="text-[17px] text-text font-medium leading-[1.55] mb-3"
              style={{ fontFamily: "var(--font-kiwi-maru)" }}
            >
              あなたの恋愛、キャリア、生き方まで。
            </p>
            <p className="text-[12px] text-text-muted leading-[1.85] mb-3">
              {profile.noteTitle}
            </p>
            <div className="flex flex-wrap gap-1.5 mb-3">
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-bg-elevated border border-border text-text-muted">約7,000字</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-bg-elevated border border-border text-text-muted">論文引用付き</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-bg-elevated border border-border text-text-muted">30日ワーク収録</span>
            </div>
            <p className="text-[11px] text-text-muted/80 leading-[1.85] mb-4">
              恋愛で繰り返してしまう理由、仕事で輝く瞬間、疲れたときの処方箋まで。{profile.name}専用の実践ガイド。
            </p>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] text-text-muted/70">
                外部サイト（note.com）へ移動します
              </span>
              <span className="text-[13px] text-accent font-medium whitespace-nowrap">
                noteで読む（¥{(profile.notePrice ?? 600).toLocaleString()}） →
              </span>
            </div>
          </a>
        </section>
      )}

      {/* Divider */}
      <div className="w-12 h-px bg-border mx-auto mb-10" />

      {/* Section 7: Representative Examples (moved after CTA block) */}
      <section className="mb-12 animate-fade-up stagger-6">
        <h2
          className="text-sm tracking-[0.2em] text-text-muted mb-6 text-center"
          style={{ fontFamily: "var(--font-fredoka)" }}
        >
          REPRESENTATIVE
        </h2>

        <div className="space-y-3">
          {/* Historical */}
          <div className="p-4 rounded-xl bg-bg-card border border-border">
            <p className="text-[11px] text-accent tracking-wider mb-2">
              歴史上の人物
            </p>
            <div className="flex flex-wrap gap-2">
              {profile.examples.historical.map((h) => (
                <span
                  key={h}
                  className="text-[13px] px-3 py-1 rounded-full bg-accent/10 border border-accent/20"
                >
                  {h}
                </span>
              ))}
            </div>
          </div>

          {/* Archetype */}
          <div className="p-4 rounded-xl bg-bg-card border border-border">
            <p className="text-[11px] text-accent tracking-wider mb-2">
              アーキタイプ
            </p>
            <p className="text-[14px]">{profile.examples.archetype}</p>
          </div>

          {/* Lifestyle */}
          <div className="p-4 rounded-xl bg-bg-card border border-border">
            <p className="text-[11px] text-accent tracking-wider mb-2">
              ライフスタイル
            </p>
            <p className="text-[13px] leading-relaxed text-text-muted">
              {profile.examples.lifestyle}
            </p>
          </div>
        </div>
      </section>

      {/* Section 4.5: Free Compatibility Summary (◎ / △) */}
      {(goodMatches.length > 0 || badMatches.length > 0) && (
        <section className="mb-10 animate-fade-up stagger-6">
          <h2
            className="text-sm tracking-[0.2em] text-text-muted mb-2 text-center"
            style={{ fontFamily: "var(--font-fredoka)" }}
          >
            COMPATIBILITY PREVIEW
          </h2>
          <p className="text-[11px] text-text-muted/80 text-center mb-5">
            {profile.name}と相性のいいタイプ・ぶつかりやすいタイプ（無料）
          </p>

          {goodMatches.length > 0 && (
            <div className="mb-4">
              <p
                className="text-[11px] tracking-[0.18em] mb-2.5 text-center"
                style={{ fontFamily: "var(--font-fredoka)", color: "#7ee8c7" }}
              >
                ◎ 相性のいいタイプ TOP3
              </p>
              <div className="grid grid-cols-3 gap-2">
                {goodMatches.map((r) => (
                  <Link
                    key={r.code}
                    href={`/gallery/${r.code}/`}
                    onClick={() => trackCompatibilityClick("result_free_good")}
                    className="flex flex-col items-center p-2.5 rounded-xl bg-bg-card border transition-all active:scale-[0.98]"
                    style={{ borderColor: "rgba(126,232,199,0.3)" }}
                  >
                    <div className="w-[68px] h-[68px]">
                      <MiniPatternCanvas
                        primary={r.primaryAxis}
                        secondary={r.secondaryAxis}
                        size={68}
                      />
                    </div>
                    <p
                      className="text-[9px] tracking-wider mt-1.5"
                      style={{ fontFamily: "var(--font-fredoka)", color: "#7ee8c7" }}
                    >
                      {r.code}
                    </p>
                    <p
                      className="text-[11px] text-center mt-0.5 leading-tight"
                      style={{ fontFamily: "var(--font-kiwi-maru)" }}
                    >
                      {r.name}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {badMatches.length > 0 && (
            <div className="mb-4">
              <p
                className="text-[11px] tracking-[0.18em] mb-2.5 text-center"
                style={{ fontFamily: "var(--font-fredoka)", color: "#ff9b9b" }}
              >
                △ ぶつかりやすいタイプ
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                {badMatches.map((r) => (
                  <Link
                    key={r.code}
                    href={`/gallery/${r.code}/`}
                    onClick={() => trackCompatibilityClick("result_free_bad")}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-bg-card border text-[12px] text-text hover:border-accent/50 active:scale-[0.97] transition-all"
                    style={{
                      borderColor: "rgba(255,155,155,0.28)",
                      fontFamily: "var(--font-kiwi-maru)",
                    }}
                  >
                    <span
                      className="text-[10px]"
                      style={{ fontFamily: "var(--font-fredoka)", color: "#ff9b9b" }}
                    >
                      {r.code}
                    </span>
                    <span>{r.name}</span>
                  </Link>
                ))}
              </div>
            </div>
          )}

          <p className="text-[10px] text-text-muted/70 text-center leading-relaxed px-2">
            ※ Big5理論に基づく傾向です。全19タイプとの恋愛・職場・友情の詳しい相性は下のガイドで解説しています。
          </p>
        </section>
      )}

      {/* Section 4.6: Compatibility Universal CTA (U1) */}
      {UNIVERSAL_ARTICLES.compatibility.noteUrl && (
        <section className="mb-10 animate-fade-up stagger-6">
          <h2
            className="text-sm tracking-[0.2em] text-text-muted mb-4 text-center"
            style={{ fontFamily: "var(--font-fredoka)" }}
          >
            COMPATIBILITY MAP
          </h2>
          <a
            href={UNIVERSAL_ARTICLES.compatibility.noteUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              trackCompatibilityClick("result_note_card");
              trackNoteClick("compatibility_map", "result");
            }}
            className="block p-5 rounded-2xl bg-gradient-to-br from-amber-500/15 via-bg-card to-bg-card
                       border border-amber-400/40 hover:border-amber-400/80 active:scale-[0.98]
                       transition-all"
          >
            <div className="flex items-center justify-between gap-2 mb-3">
              <p
                className="text-[10px] tracking-[0.25em]"
                style={{ fontFamily: "var(--font-fredoka)", color: "#ffd154" }}
              >
                ALL 190 PAIRS  ·  note
              </p>
              <span
                className="text-[11px] px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/40 font-medium whitespace-nowrap"
                style={{ color: "#ffd154" }}
              >
                有料note · ¥{UNIVERSAL_ARTICLES.compatibility.notePrice.toLocaleString()}
              </span>
            </div>
            <p
              className="text-[17px] text-text font-medium leading-[1.55] mb-3"
              style={{ fontFamily: "var(--font-kiwi-maru)" }}
            >
              {UNIVERSAL_ARTICLES.compatibility.tagline}
            </p>
            <p className="text-[12px] text-text-muted leading-[1.85] mb-3">
              {UNIVERSAL_ARTICLES.compatibility.noteTitle}
            </p>
            <div className="flex flex-wrap gap-1.5 mb-3">
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-bg-elevated border border-border text-text-muted">全190ペア網羅</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-bg-elevated border border-border text-text-muted">恋愛・職場・友情</span>
            </div>
            <p className="text-[11px] text-text-muted/80 leading-[1.85] mb-4">
              {UNIVERSAL_ARTICLES.compatibility.description}
            </p>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] text-text-muted/70">
                外部サイト（note.com）へ移動します
              </span>
              <span
                className="text-[13px] font-medium whitespace-nowrap"
                style={{ color: "#ffd154" }}
              >
                190ペア全部を読む（¥{UNIVERSAL_ARTICLES.compatibility.notePrice.toLocaleString()}） →
              </span>
            </div>
          </a>
        </section>
      )}

      {/* Section 4.7: Love guide CTA (U2) */}
      {UNIVERSAL_ARTICLES.love.noteUrl && (
        <section className="mb-10 animate-fade-up stagger-6">
          <h2
            className="text-sm tracking-[0.2em] text-text-muted mb-4 text-center"
            style={{ fontFamily: "var(--font-fredoka)" }}
          >
            LOVE GUIDE
          </h2>
          <a
            href={UNIVERSAL_ARTICLES.love.noteUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackNoteClick("love_guide", "result")}
            className="block p-5 rounded-2xl bg-gradient-to-br from-rose-500/15 via-bg-card to-bg-card
                       border border-rose-400/40 hover:border-rose-400/80 active:scale-[0.98]
                       transition-all"
          >
            <div className="flex items-center justify-between gap-2 mb-3">
              <p
                className="text-[10px] tracking-[0.25em]"
                style={{ fontFamily: "var(--font-fredoka)", color: "#ff8ab0" }}
              >
                ALL ABOUT LOVE  ·  note
              </p>
              <span
                className="text-[11px] px-2.5 py-0.5 rounded-full bg-rose-500/15 border border-rose-400/40 font-medium whitespace-nowrap"
                style={{ color: "#ff8ab0" }}
              >
                有料note · ¥{UNIVERSAL_ARTICLES.love.notePrice.toLocaleString()}
              </span>
            </div>
            <p
              className="text-[17px] text-text font-medium leading-[1.55] mb-3"
              style={{ fontFamily: "var(--font-kiwi-maru)" }}
            >
              {UNIVERSAL_ARTICLES.love.tagline}
            </p>
            <p className="text-[12px] text-text-muted leading-[1.85] mb-3">
              {UNIVERSAL_ARTICLES.love.noteTitle}
            </p>
            <div className="flex flex-wrap gap-1.5 mb-3">
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-bg-elevated border border-border text-text-muted">約9,200字</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-bg-elevated border border-border text-text-muted">別れの科学</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-bg-elevated border border-border text-text-muted">恋愛不安の処方箋</span>
            </div>
            <p className="text-[11px] text-text-muted/80 leading-[1.85] mb-4">
              {UNIVERSAL_ARTICLES.love.description}
            </p>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] text-text-muted/70">
                外部サイト（note.com）へ移動します
              </span>
              <span
                className="text-[13px] font-medium whitespace-nowrap"
                style={{ color: "#ff8ab0" }}
              >
                恋愛の全体像を読む（¥{UNIVERSAL_ARTICLES.love.notePrice.toLocaleString()}） →
              </span>
            </div>
          </a>
        </section>
      )}

      {/* Divider */}
      <div className="w-12 h-px bg-border mx-auto mb-10" />

      {/* Section 5: Share & Actions */}
      <section className="flex flex-col items-center gap-3 animate-fade-up stagger-6">
        <p className="text-[11px] tracking-[0.2em] text-text-muted mb-1" style={{ fontFamily: "var(--font-fredoka)" }}>
          SHARE
        </p>
        <div className="grid grid-cols-4 gap-2 w-full mb-1">
          <button
            type="button"
            onClick={handleSaveImage}
            className="flex flex-col items-center gap-1 py-3 bg-bg-card border border-border rounded-xl
                       hover:border-accent/40 active:scale-[0.96] transition-all"
            aria-label="模様画像を保存"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={saved ? "text-accent" : "text-text"}>
              {saved ? (
                <polyline points="20 6 9 17 4 12" />
              ) : (
                <>
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="7 10 12 15 17 10" />
                  <line x1="12" y1="15" x2="12" y2="3" />
                </>
              )}
            </svg>
            <span className="text-[10px] text-text-muted">
              {saved ? "保存済" : "画像保存"}
            </span>
          </button>
          <button
            onClick={handleShareX}
            className="flex flex-col items-center gap-1 py-3 bg-bg-card border border-border rounded-xl
                       hover:border-accent/40 active:scale-[0.96] transition-all"
            aria-label="Xでシェア"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" className="text-text">
              <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
            </svg>
            <span className="text-[10px] text-text-muted">X</span>
          </button>
          <button
            onClick={handleShareLine}
            className="flex flex-col items-center gap-1 py-3 bg-bg-card border border-border rounded-xl
                       hover:border-[#06C755]/50 active:scale-[0.96] transition-all"
            aria-label="LINEでシェア"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="#06C755">
              <path d="M19.365 9.863c.349 0 .63.285.63.631 0 .345-.281.63-.63.63H17.61v1.125h1.755c.349 0 .63.283.63.63 0 .344-.281.629-.63.629h-2.386c-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63h2.386c.346 0 .627.285.627.63 0 .349-.281.63-.63.63H17.61v1.125zm-3.855 3.016c0 .27-.174.51-.432.596-.064.021-.133.031-.199.031-.211 0-.391-.09-.51-.25l-2.443-3.317v2.94c0 .344-.279.629-.631.629-.346 0-.626-.285-.626-.63V8.108c0-.27.173-.51.43-.595.06-.023.136-.033.194-.033.195 0 .375.104.495.254l2.462 3.33V8.108c0-.345.282-.63.63-.63.345 0 .63.285.63.63zm-5.741 0c0 .344-.282.629-.631.629-.345 0-.627-.285-.627-.63V8.108c0-.345.282-.63.63-.63.346 0 .628.285.628.63zm-2.466.629H4.917c-.345 0-.63-.285-.63-.629V8.108c0-.345.285-.63.63-.63.348 0 .63.285.63.63v3.742h1.756c.348 0 .629.283.629.63 0 .344-.282.629-.629.629M24 10.314C24 4.943 18.615.572 12 .572S0 4.943 0 10.314c0 4.811 4.27 8.842 10.035 9.608.391.082.923.258 1.058.59.12.301.079.766.038 1.08l-.164 1.02c-.045.301-.24 1.186 1.049.645 1.291-.539 6.916-4.078 9.436-6.975C23.176 14.393 24 12.458 24 10.314"/>
            </svg>
            <span className="text-[10px] text-text-muted">LINE</span>
          </button>
          <button
            onClick={handleCopy}
            className="flex flex-col items-center gap-1 py-3 bg-bg-card border border-border rounded-xl
                       hover:border-accent/40 active:scale-[0.96] transition-all relative"
            aria-label="URLをコピー"
          >
            {copied ? (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-accent">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-text">
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
              </svg>
            )}
            <span className="text-[10px] text-text-muted">
              {copied ? "コピー済" : "URL"}
            </span>
          </button>
        </div>

        <button
          onClick={handleRestart}
          className="w-full py-3.5 bg-transparent border border-border rounded-xl
                     text-text-muted text-sm font-medium tracking-wider
                     hover:border-text-muted/30 active:scale-[0.98] transition-all mt-2"
          style={{ fontFamily: "var(--font-kiwi-maru)" }}
        >
          もう一度診断する
        </button>

        <p className="text-[10px] text-text-muted/50 mt-4 text-center leading-relaxed">
          Based on Big Five Personality Model
          <br />
          Chamorro-Premuzic, Palmer & Schloss, Barrick & Mount, et al.
        </p>

        <div className="flex items-center justify-center gap-4 mt-2 text-[11px] text-text-muted/70">
          <Link href="/privacy/" className="hover:text-accent transition-colors underline underline-offset-4 decoration-border">
            プライバシーポリシー
          </Link>
          <span aria-hidden>·</span>
          <Link href="/terms/" className="hover:text-accent transition-colors underline underline-offset-4 decoration-border">
            利用規約
          </Link>
        </div>
      </section>
    </div>
  );
}

export default function ResultPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-dvh flex items-center justify-center">
          <div className="flex gap-2">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="w-2.5 h-2.5 rounded-full bg-accent"
                style={{
                  animation: "pulse-soft 1.2s ease-in-out infinite",
                  animationDelay: `${i * 0.2}s`,
                }}
              />
            ))}
          </div>
        </div>
      }
    >
      <ResultContent />
    </Suspense>
  );
}
