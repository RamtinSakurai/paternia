import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "プライバシーポリシー | paternia",
  description:
    "paternia（パターニア）のプライバシーポリシー。性格診断の回答・スコアの取り扱いとGoogle Analytics 4の計測範囲について説明します。",
  alternates: {
    canonical: "/privacy/",
  },
};

export default function PrivacyPage() {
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
          href="/terms/"
          className="text-[11px] text-text-muted hover:text-accent transition-colors tracking-wider"
          style={{ fontFamily: "var(--font-kiwi-maru)" }}
        >
          利用規約 →
        </Link>
      </div>

      <header className="mb-8 text-center">
        <p
          className="text-[11px] tracking-[0.25em] text-text-muted mb-2"
          style={{ fontFamily: "var(--font-fredoka)" }}
        >
          PRIVACY POLICY
        </p>
        <h1
          className="text-[22px] font-medium text-text"
          style={{ fontFamily: "var(--font-shippori)" }}
        >
          プライバシーポリシー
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
            1. 診断回答・性格スコアの取り扱い
          </h2>
          <p className="text-text/90">
            paternia（以下「当サイト」）では、会員登録や氏名・メールアドレス等の個人情報の入力は不要です。性格診断の各質問への個別回答および算出されたBig5スコアは、ユーザーのブラウザ内のみで計算され、当サイトのサーバーや外部のアクセス解析ツールへ送信・保存することはありません。
          </p>
          <p className="text-text-muted text-[12px] mt-2.5">
            ※診断途中の進捗保持および「前回の結果を見る」機能のために、ブラウザ内の sessionStorage / localStorage に一時保存されます。ブラウザのサイトデータ削除によりいつでも消去できます。
          </p>
        </section>

        <section className="p-5 rounded-2xl bg-bg-card border border-border">
          <h2
            className="text-[14px] font-medium text-accent mb-2.5"
            style={{ fontFamily: "var(--font-kiwi-maru)" }}
          >
            2. アクセス解析ツール（Google Analytics 4）の利用
          </h2>
          <p className="text-text/90">
            当サイトでは、サイトの利用状況の把握および診断体験の改善を目的として、Google LLC が提供する Google Analytics 4（GA4）を利用しています。計測対象はページ閲覧、診断の開始・進捗・完了、画像保存、シェアや外部リンクのクリック回数などの統計情報に限られます。
          </p>
          <p className="text-text/90 mt-2.5">
            診断結果ページのURLに含まれるスコア関連パラメータは解析送信前に除外処理を行っており、個人の性格スコアや特定につながる情報は送信されません。
          </p>
          <p className="text-text-muted text-[12px] mt-2.5">
            Google によるデータ収集・処理の仕組みやオプトアウト方法は、
            <a
              href="https://policies.google.com/technologies/partner-sites?hl=ja"
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent underline underline-offset-4 decoration-accent/40 hover:decoration-accent ml-1"
            >
              Google のサービスを使用するサイトやアプリから収集した情報の Google による使用
            </a>
            をご確認ください。
          </p>
        </section>

        <section className="p-5 rounded-2xl bg-bg-card border border-border">
          <h2
            className="text-[14px] font-medium text-accent mb-2.5"
            style={{ fontFamily: "var(--font-kiwi-maru)" }}
          >
            3. 外部サービスへのリンク
          </h2>
          <p className="text-text/90">
            当サイトには、note.com や SNS 等の外部サービスへのリンクが含まれています。遷移先の外部サービスにおける個人情報の取り扱いや決済情報については、各サービス提供元のプライバシーポリシーをご確認ください。
          </p>
        </section>

        <section className="p-5 rounded-2xl bg-bg-card border border-border">
          <h2
            className="text-[14px] font-medium text-accent mb-2.5"
            style={{ fontFamily: "var(--font-kiwi-maru)" }}
          >
            4. お問い合わせ・ポリシーの変更
          </h2>
          <p className="text-text/90">
            当サイトのプライバシーに関するお問い合わせは、
            <a
              href="https://note.com/paternia"
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent underline underline-offset-4 decoration-accent/40 hover:decoration-accent mx-1"
            >
              paternia 公式 note
            </a>
            のクリエイター問い合わせ窓口よりご連絡ください。本ポリシーの内容は必要に応じて改定することがあり、改定後は本ページにて公表します。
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
