import { useEffect, useRef, useState } from "react";
import { Send, X } from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const WELCOME = "Hi! I'm Muse AI, your personal fashion assistant. 💜 Ask me anything about fashion, styling, or your OutfitMuse recommendations. Let's find your perfect look!";

function MuseBot({ className = "" }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 64 64" fill="none" className={className}>
      <path d="M32 8v6" stroke="#694B59" strokeWidth="3" strokeLinecap="round" />
      <circle cx="32" cy="7" r="4" fill="#D98286" stroke="#694B59" strokeWidth="2" />
      <path d="M15 25a17 17 0 0 1 34 0v10a17 17 0 0 1-34 0V25Z" fill="#FFF8F1" stroke="#694B59" strokeWidth="3" />
      <path d="M15 27H9a4 4 0 0 0-4 4v4a4 4 0 0 0 4 4h6m34-12h6a4 4 0 0 1 4 4v4a4 4 0 0 1-4 4h-6" fill="#F3ACA6" stroke="#694B59" strokeWidth="3" strokeLinejoin="round" />
      <path d="M23 29v2m18-2v2" stroke="#382D35" strokeWidth="4" strokeLinecap="round" />
      <path d="M27 38c1.4 2 3.1 3 5 3s3.6-1 5-3" stroke="#694B59" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="21" cy="36" r="2.5" fill="#F3ACA6" />
      <circle cx="43" cy="36" r="2.5" fill="#F3ACA6" />
      <path d="M21 50h22a7 7 0 0 1 7 7v2H14v-2a7 7 0 0 1 7-7Z" fill="#D9C8E8" stroke="#694B59" strokeWidth="3" strokeLinejoin="round" />
      <path d="M29 52h6" stroke="#FFF8F1" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export default function MuseChat({ recommendation = null, onClearRecommendation, openSignal = 0 }) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const bottomRef = useRef(null);
  const sendingRef = useRef(false);

  useEffect(() => {
    if (openSignal > 0) setOpen(true);
  }, [openSignal]);

  useEffect(() => {
    if (open && messages.length === 0) setMessages([{ role: "model", text: WELCOME }]);
  }, [open, messages.length]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView?.({ behavior: "smooth" });
  }, [messages, loading]);

  const send = async (event) => {
    event.preventDefault();
    const text = draft.trim();
    if (!text || sendingRef.current) return;
    sendingRef.current = true;
    const prior = messages.filter((message) => !message.error && message.text !== WELCOME);
    const nextMessages = [...messages, { role: "user", text }];
    setMessages(nextMessages);
    setDraft("");
    setError("");
    setLoading(true);
    try {
      const token = sessionStorage.getItem("token");
      const response = await fetch(`${API_URL}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          message: text,
          history: prior.slice(-16).map(({ role, text: body }) => ({ role, text: body })),
          recommendation: recommendation ? { outfitKey: recommendation.outfitKey, occasion: recommendation.occasion } : null,
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(typeof data.message === "string" ? data.message : "Muse AI couldn't reply. Please try again.");
      if (typeof data.reply !== "string" || !data.reply.trim()) throw new Error("Muse AI returned an empty reply. Please try again.");
      setMessages((current) => [...current, { role: "model", text: data.reply.trim() }]);
    } catch (sendError) {
      setError(typeof sendError?.message === "string" ? sendError.message : "Muse AI is temporarily unavailable.");
      setMessages((current) => current.filter((message, index) => !(index === current.length - 1 && message.role === "user" && message.text === text)));
      setDraft(text);
    } finally {
      sendingRef.current = false;
      setLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([{ role: "model", text: WELCOME }]);
    setError("");
    onClearRecommendation?.();
  };

  return (
    <div className="fixed bottom-5 right-5 z-[100] sm:bottom-7 sm:right-7">
      {open && (
        <section aria-label="Muse AI chat" className="mb-3 flex h-[min(640px,calc(100dvh-112px))] w-[min(390px,calc(100vw-32px))] flex-col overflow-hidden rounded-[1.6rem] border border-[#E7D8D2] bg-[#FFFEFC] shadow-[0_24px_80px_-24px_rgba(45,38,38,0.42)]">
          <header className="flex items-center justify-between bg-[#2D2626] px-4 py-4 text-[#F7F1E4]">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#F2C5C7]/20"><MuseBot className="h-10 w-10" /></span>
              <div><h2 className="font-serif-editorial text-lg leading-tight">Muse AI</h2><p className="text-[10px] uppercase tracking-[0.15em] text-white/65">Your Personal Fashion Assistant</p></div>
            </div>
            <button type="button" aria-label="Close Muse AI" onClick={() => setOpen(false)} className="rounded-full p-2 text-white/75 transition hover:bg-white/10 hover:text-white"><X className="h-4 w-4" /></button>
          </header>

          {recommendation && <div className="flex items-center justify-between gap-2 border-b border-[#EDE3DD] bg-[#F8EFDA]/70 px-4 py-2 text-[11px] text-[#4E4240]"><span className="truncate">Discussing your {recommendation.occasion || "outfit"} recommendation</span><button type="button" onClick={onClearRecommendation} className="shrink-0 font-semibold text-[#B25B60]">Clear</button></div>}

          <div className="flex-1 space-y-3 overflow-y-auto bg-[radial-gradient(ellipse_at_top,_#FCF5EF,_#FFFEFC_60%)] px-3.5 py-4 sm:px-4">
            {messages.map((message, index) => (
              <div key={`${index}-${message.role}`} className={`flex items-end gap-2 ${message.role === "user" ? "justify-end" : "justify-start"}`}>
                {message.role !== "user" && <MuseBot className="mb-0.5 h-7 w-7 shrink-0" />}
                <p className={`max-w-[82%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-[13px] leading-5 ${message.role === "user" ? "rounded-br-md bg-[#2D2626] text-white" : "rounded-bl-md border border-[#EFE5DE] bg-white text-[#403635] shadow-sm"}`}>{typeof message.text === "string" ? message.text : "Muse AI couldn't display that reply. Please try again."}</p>
              </div>
            ))}
            {loading && <div className="flex items-end gap-2 justify-start"><MuseBot className="mb-0.5 h-7 w-7 shrink-0" /><div className="flex items-center gap-1.5 rounded-2xl rounded-bl-md border border-[#EFE5DE] bg-white px-4 py-3 shadow-sm" role="status" aria-label="Muse AI is typing"><span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#D98286] [animation-delay:-0.2s]" /><span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#D98286] [animation-delay:-0.1s]" /><span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#D98286]" /></div></div>}
            <div ref={bottomRef} />
          </div>

          {error && <p role="alert" className="px-4 pb-2 text-xs text-[#B25B60]">{error}</p>}
          <form onSubmit={send} className="flex items-end gap-2 border-t border-[#EDE3DD] bg-white p-3">
            <button type="button" onClick={clearChat} disabled={loading} className="shrink-0 rounded-full px-2 py-2 text-[10px] font-semibold text-[#8A7C79] transition hover:bg-[#F7F1E4] hover:text-[#4E4240] disabled:opacity-40" aria-label="Clear conversation">Clear</button>
            <textarea value={draft} onChange={(event) => setDraft(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); send(event); } }} rows={1} maxLength={2000} placeholder="Ask Muse about your style…" className="max-h-24 min-h-10 flex-1 resize-y rounded-2xl border border-[#E7D8D2] bg-[#FFFEFC] px-3 py-2.5 text-sm text-[#2D2626] outline-none placeholder:text-[#A39490] focus:border-[#D98286]" />
            <button type="submit" disabled={loading || !draft.trim()} aria-label="Send message" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#D98286] text-white shadow-sm transition hover:bg-[#B25B60] disabled:cursor-not-allowed disabled:opacity-45"><Send className="h-4 w-4" /></button>
          </form>
        </section>
      )}
      <div className="flex justify-end">
        <button type="button" onClick={() => setOpen((value) => !value)} aria-expanded={open} aria-label={open ? "Close Muse AI" : "Open Muse AI"} className="group flex items-center gap-2 rounded-full bg-[#2D2626] px-4 py-3 text-sm font-semibold text-[#F7F1E4] shadow-[0_12px_30px_-10px_rgba(45,38,38,0.55)] transition hover:-translate-y-0.5 hover:bg-[#4E4240]">
          {open ? <X className="h-4 w-4 text-[#F3ACA6]" /> : <MuseBot className="h-8 w-8" />}
          <span className="max-w-0 overflow-hidden whitespace-nowrap opacity-0 transition-all group-hover:max-w-24 group-hover:opacity-100 sm:max-w-24 sm:opacity-100">Muse AI</span>
        </button>
      </div>
    </div>
  );
}
