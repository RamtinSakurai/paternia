import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "利用規約 | paternia",
  description:
    "paternia（パターニア）の利用規約。性格診断の位置づけ、模様画像の利用範囲、外部有料記事および免責事項について定めます。",
  alternates: {
    canonical: "/terms/",
  },
};

export default function TermsPage() {
  return (
    <div className="min-h-dvh flex flex-col px-5 pt-5 pb-16">
      <div className="flex items-center justify-between mb-8">
        <Link
          href="/"
          className="text-accent/80 hover:text-accent transition-colors text-[15px] tracking-[0.08em] lowercase"
          style={{ fontFamily: "var(--font-fredoka)" }}
          aria-label="トップへ"
        >
          paternia
        </Link>
        <Link
          href="/privacy/"
          className="text-[11px] text-text-muted hover:text-accent transition-colors tracking-wider"
          style={{ fontFamily: "var(--font-kiwi-maru)" }}
        >
          プライバシーポリシー →
        </Link>
      </div>

      <header className="mb-8 text-center">
        <p
          className="text-[11px] tracking-[0.25em] text-text-muted mb-2"
          style={{ fontFamily: "var(--font-fredoka)" }}
        >
          TERMS OF SERVICE
        </p>
        <h1
          className="text-[22px] font-medium text-text"
          style={{ fontFamily: "var(--font-shippori)" }}
        >
          利用規約
        </h1>
        <p className="text-[11px] text-text-muted mt-2">
          最終更新日：2026年12月30日
        </p>
      </header>

      <div className="space-y-5 text-[13px] leading-[1.9] text-text">
        <section className="p-5 rounded-2xl bg-bg-card border border-border">
          <h2
            className="text-[14px] font-medium text-accent mb-2.5"
            style={{ fontFamily: "var(--font-kiwi-maru)" }}
          >
            1. 本サービスの位置づけ
          </h2>
          <p className="text-text/90">
            paternia（以下「当サイト」）は、心理学におけるビッグファイブ（Big5）の5因子モデルをベースに、独自の20種類の模様タイプとして性格傾向を可視化する無料の自己理解・エンターテインメント向けWebサービスです。
          </p>
          <p className="text-text/90 mt-2.5">
            当サイトの診断結果・解説・相性表示は医学的診断、心理療法、採用・人事評価などの専門的判断を目的としたものではありません。結果の受け止め方や活用はご自身の判断と責任にて行ってください。
          </p>
        </section>

        <section className="p-5 rounded-2xl bg-bg-card border border-border">
          <h2
            className="text-[14px] font-medium text-accent mb-2.5"
            style={{ fontFamily: "var(--font-kiwi-maru)" }}
          >
            2. 著作権・模様画像の利用範囲
          </h2>
          <p className="text-text/90">
            当サイトに掲載される文章、デザイン、生成模様およびプログラムに関する権利は運営者に帰属します。
          </p>
          <p className="text-text/90 mt-2.5">
            結果画面から保存した模様画像は、個人のSNS（X・Instagram・LINE等）でのシェアやプロフィールアイコン等の非商用利用に限り自由にご使用いただけます。無断での商用転用、再配布、当サイトのコンテンツを丸ごと複製する行為はご遠慮ください。
          </p>
        </section>

        <section className="p-5 rounded-2xl bg-bg-card border border-border">
          <h2
            className="text-[14px] font-medium text-accent mb-2.5"
            style={{ fontFamily: "var(--font-kiwi-maru)" }}
          >
            3. 有料コンテンツについて
          </h2>
          <p className="text-text/90">
            当サイトから案内している有料記事は、外部プラットフォーム（note.com）上で販売・提供されています。購入手続き、決済、返金条件等の詳細については、note.com の定める利用規約および各記事ページの表記をご確認ください。
          </p>
        </section>

        <section className="p-5 rounded-2xl bg-bg-card border border-border">
          <h2
            className="text-[14px] font-medium text-accent mb-2.5"
            style={{ fontFamily: "var(--font-kiwi-maru)" }}
          >
            4. 免責事項・規約の変更
          </h2>
          <p className="text-text/90">
            当サイトは、予告なく内容の変更・提供の中断または終了を行うことがあります。当サイトの利用により生じたいかなる損害についても、運営者に故意または重過失がある場合を除き責任を負いかねます。本規約は必要に応じて改定される場合があります。
          </p>
        </section>
      </div>

      <div className="mt-10 flex flex-col items-center gap-3">
        <Link
          href="/"
          className="px-8 py-3 rounded-xl bg-bg-card border border-border text-[13px] text-text-muted hover:text-accent hover:border-accent/40 transition-all"
          style={{ fontFamily: "var(--font-kiwi-maru)" }}
        >
          トップページへ戻る
        </Link>
      </div>
    </div>
  );
}
