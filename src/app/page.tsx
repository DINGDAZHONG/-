"use client";

import { FormEvent, useState } from "react";

type GenerateResponse = {
  result?: string;
  text?: string;
  content?: string;
  error?: string;
};

export default function Home() {
  const [prompt, setPrompt] = useState("");
  const [result, setResult] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleGenerate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmed = prompt.trim();
    if (!trimmed || loading) return;

    setLoading(true);
    setError("");
    setResult("");

    try {
      const apiBase = (process.env.NEXT_PUBLIC_API_BASE_URL ?? "").replace(
        /\/$/,
        "",
      );
      const response = await fetch(`${apiBase}/generate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ prompt: trimmed }),
      });

      const data = (await response.json().catch(() => ({}))) as GenerateResponse;

      if (!response.ok) {
        throw new Error(data.error || `请求失败（${response.status}）`);
      }

      const output = data.result ?? data.text ?? data.content ?? "";
      if (!output) {
        throw new Error("接口未返回可用结果");
      }

      setResult(output);
    } catch (err) {
      setError(err instanceof Error ? err.message : "生成失败，请稍后重试");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-5 py-14 sm:px-8 sm:py-20">
      <header className="animate-fade-up mb-10">
        <p className="mb-3 font-[family-name:var(--font-syne)] text-sm font-semibold tracking-[0.18em] text-accent uppercase">
          AI Written
        </p>
        <h1 className="font-[family-name:var(--font-syne)] text-4xl leading-tight font-bold tracking-tight text-foreground sm:text-5xl">
          写一句想法，生成一段文案
        </h1>
        <p className="mt-3 max-w-lg text-base leading-relaxed text-muted">
          输入提示词，点击生成，结果会显示在下方。
        </p>
      </header>

      <form
        onSubmit={handleGenerate}
        className="animate-fade-up space-y-4"
        style={{ animationDelay: "80ms" }}
      >
        <label htmlFor="prompt" className="block text-sm font-medium text-foreground">
          提示词
        </label>
        <textarea
          id="prompt"
          name="prompt"
          rows={5}
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="例如：写一段介绍智能手表的短文案，语气轻松专业"
          disabled={loading}
          className="w-full resize-y rounded-xl border border-border bg-surface px-4 py-3 text-base leading-relaxed text-foreground shadow-[0_1px_0_rgba(255,255,255,0.6)_inset] outline-none transition-[border-color,box-shadow] placeholder:text-muted/70 focus:border-accent focus:shadow-[0_0_0_3px_var(--accent-soft)] disabled:cursor-not-allowed disabled:opacity-60"
        />

        <button
          type="submit"
          disabled={loading || !prompt.trim()}
          className="inline-flex h-12 min-w-36 items-center justify-center rounded-xl bg-accent px-6 text-sm font-semibold text-white transition-[background-color,transform,opacity] hover:bg-accent-hover active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? (
            <span className="inline-flex items-center gap-2">
              生成中
              <span className="inline-flex gap-1" aria-hidden>
                <span className="loading-dot size-1.5 rounded-full bg-white" />
                <span className="loading-dot size-1.5 rounded-full bg-white" />
                <span className="loading-dot size-1.5 rounded-full bg-white" />
              </span>
            </span>
          ) : (
            "生成"
          )}
        </button>
      </form>

      <section
        className="animate-fade-up mt-10"
        style={{ animationDelay: "160ms" }}
        aria-live="polite"
      >
        <h2 className="mb-3 text-sm font-medium text-foreground">生成结果</h2>

        <div className="min-h-40 rounded-xl border border-border bg-surface px-4 py-4 shadow-[0_1px_0_rgba(255,255,255,0.6)_inset]">
          {loading && (
            <p className="flex items-center gap-2 text-sm text-muted">
              <span className="inline-block size-4 animate-spin rounded-full border-2 border-accent/30 border-t-accent" />
              正在调用 /generate，请稍候…
            </p>
          )}

          {!loading && error && (
            <p className="text-sm leading-relaxed text-danger">{error}</p>
          )}

          {!loading && !error && result && (
            <p className="whitespace-pre-wrap text-base leading-7 text-result">
              {result}
            </p>
          )}

          {!loading && !error && !result && (
            <p className="text-sm text-muted">生成内容将显示在这里。</p>
          )}
        </div>
      </section>
    </main>
  );
}
