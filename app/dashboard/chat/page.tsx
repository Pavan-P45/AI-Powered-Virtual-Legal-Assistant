'use client';

import React, { useMemo, useRef, useState } from 'react';

type Citation = { idx: number; title: string; url: string; host?: string };
type Msg = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  at: number;
  citations?: Citation[];
};

function uid() { return Math.random().toString(36).slice(2); }

export default function ChatPage() {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const lastSummary = useMemo(() => {
    const m = [...messages].reverse().find(
      (x) => x.role === 'assistant' && x.content.startsWith('**Case Summary**')
    );
    return m ? m.content.replace('**Case Summary**', '').trim() : null;
  }, [messages]);

  function pushMessage(m: Msg) { setMessages((prev) => [...prev, m]); }
  function replaceMessage(id: string, content: string, citations?: Msg['citations']) {
    setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, content, citations } : m)));
  }

  async function handleSend() {
    const q = input.trim();
    if (!q) return;

    const userId = uid();
    pushMessage({ id: userId, role: 'user', content: q, at: Date.now() });
    setInput('');

    const thinkingId = uid();
    pushMessage({ id: thinkingId, role: 'assistant', content: 'Thinking…', at: Date.now() });
    setSending(true);
    try {
      const res = await fetch('/api/live-answer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ q }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.ok) {
        replaceMessage(thinkingId, data.answer || '(no answer)', data.citations as Citation[] | undefined);
      } else {
        replaceMessage(thinkingId, data?.message || data?.error || 'I could not answer right now.');
      }
    } catch {
      replaceMessage(thinkingId, 'I could not answer right now.');
    } finally {
      setSending(false);
    }
  }

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);

    const form = new FormData();
    form.append('file', file); // field name must be "file"

    const pendingId = uid();
    pushMessage({ id: pendingId, role: 'assistant', content: `Analyzing "${file.name}"…`, at: Date.now() });

    try {
      const res = await fetch('/api/analyze-doc', { method: 'POST', body: form });
      const data = await res.json().catch(() => null);

      if (res.ok && data?.ok && data?.summary) {
        replaceMessage(
          pendingId,
          `**Case Summary**\n\n${data.summary}\n\n*You can click “Predict verdict” to estimate an outcome.*`
        );
      } else {
        // show real API error if present; otherwise a friendly fallback
        const msg =
          data?.error ||
          data?.message ||
          'Could not analyze this file. If it is scanned, try an OCR-enabled version.';
        replaceMessage(pendingId, msg);
      }
    } catch {
      replaceMessage(
        pendingId,
        'Could not analyze this file right now. Please try again.'
      );
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  }

  async function handlePredictVerdict() {
    if (!lastSummary) {
      pushMessage({
        id: uid(),
        role: 'assistant',
        content: 'Please upload a document (text PDF) to get a summary, then I can estimate a likely verdict.',
        at: Date.now(),
      });
      return;
    }

    const pendingId = uid();
    pushMessage({ id: pendingId, role: 'assistant', content: 'Estimating likely verdict…', at: Date.now() });

    try {
      const res = await fetch('/api/predict-verdict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ summary: lastSummary }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.ok) {
        replaceMessage(pendingId, data.answer || '(no answer)', data.citations as Citation[] | undefined);
      } else {
        replaceMessage(
          pendingId,
          data?.message || data?.error || 'Due to limited information I can’t predict a likely verdict.'
        );
      }
    } catch {
      replaceMessage(pendingId, 'Could not generate a verdict estimate right now. Please try again.');
    }
  }

  return (
    <div className="flex h-[calc(100dvh-120px)] flex-col">
      {/* Toolbar */}
      <div className="flex items-center gap-2 border-b px-4 py-3 bg-white/70 dark:bg-neutral-900/60 backdrop-blur">
        <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded border cursor-pointer bg-white dark:bg-neutral-900 hover:bg-neutral-50 dark:hover:bg-neutral-800">
          <input
            ref={fileRef}
            type="file"
            accept="application/pdf"
            className="hidden"
            onChange={handleUpload}
            disabled={uploading}
          />
          {uploading ? 'Uploading…' : 'Upload PDF'}
        </label>
        <button
          onClick={() => setMessages([])}
          className="px-3 py-1.5 rounded border bg-white dark:bg-neutral-900 hover:bg-neutral-50 dark:hover:bg-neutral-800"
          title="Clear chat and start a new question"
        >
          New topic
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
        {messages.map((m) => (
          <div key={m.id} className="flex">
            <div
              className={`max-w-[85%] rounded-xl px-4 py-2 shadow-sm ${
                m.role === 'user'
                  ? 'ml-auto bg-blue-600 text-white'
                  : 'mr-auto bg-neutral-100 dark:bg-neutral-800'
              }`}
            >
              <div className="prose prose-sm dark:prose-invert whitespace-pre-wrap">
                {m.content}
              </div>
              {m.citations?.length ? (
                <div className="mt-2 text-xs opacity-80">
                  Sources:{' '}
                  {m.citations.map((c, i) => (
                    <a
                      key={i}
                      href={c.url}
                      target="_blank"
                      rel="noreferrer"
                      className="underline mr-2"
                      title={c.title}
                    >
                      [{c.idx}] {c.host || new URL(c.url).hostname.replace(/^www\./, '')}
                    </a>
                  ))}
                </div>
              ) : null}
            </div>
          </div>
        ))}
      </div>

      {/* Composer with Predict next to input */}
      <div className="border-t px-4 py-3 bg-white/70 dark:bg-neutral-900/60 backdrop-blur">
        <div className="flex items-center gap-2">
          <input
            className="flex-1 rounded border px-3 py-2 bg-white dark:bg-neutral-900 outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Type your question…"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
          />
          {lastSummary ? (
            <button
              onClick={handlePredictVerdict}
              className="px-3 py-2 rounded border bg-white dark:bg-neutral-900 hover:bg-neutral-50 dark:hover:bg-neutral-800"
              title="Estimate likely verdict using the latest summary"
            >
              Predict verdict
            </button>
          ) : null}
          <button
            onClick={handleSend}
            disabled={sending}
            className="px-3 py-2 rounded bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-60"
          >
            {sending ? 'Sending…' : 'Send'}
          </button>
        </div>
        <div className="mt-1 text-xs opacity-70">
          Tip: Upload a <strong>text-based PDF</strong> to get a summary. Prediction is optional and only uses that summary.
        </div>
      </div>
    </div>
  );
}
