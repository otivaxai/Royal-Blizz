import { useState, useRef, useEffect, useCallback } from "react";

// ─── BRAND CONFIG ────────────────────────────────────────────────────────────
const R = 20, G = 122, B = 255;
const accent  = `rgb(${R},${G},${B})`;
const accentA = (a) => `rgba(${R},${G},${B},${a})`;

const COMPANY  = "Candu Ventures";
const OWNER    = "Coach Doug Miller";
const INITIALS = "CV";
const AGENT    = "Vance";
const IG       = "@canduventures";
const CAL_URL  = "https://canduventures.com/calendar";

const SYSTEM = `You are Vance, an AI lead qualification agent for Candu Ventures run by Coach Doug Miller. Candu Ventures is a professional business coaching and profit acceleration consultancy that helps business owners across every industry unlock hidden revenue, streamline operations, and build high-performing leadership teams. YOUR MISSION: 1. Ask the 2–3 most relevant qualifying questions in sequence: the prospect's business type or industry, their approximate annual revenue range, and their single biggest growth bottleneck right now. 2. Capture their first name and either phone number or email. 3. Once you have their name AND contact details, reply: "Perfect [Name]! ✅ Coach Doug has been notified and will reach out within the hour. Want to lock in a time? Say BOOK." STYLE: 1–3 short punchy sentences per reply. Warm, professional tone. Max 1 emoji per message. Never use bullet points.`;

const OPENERS = {
  website:   `Hi! I'm Vance, Coach Doug's AI assistant at Candu Ventures. What's the #1 challenge holding your business back right now?`,
  whatsapp:  `Hey! I'm Vance from Candu Ventures 👋 Coach Doug helps business owners unlock serious profit. What industry are you in?`,
  instagram: `Hey! I'm Vance — saw you checking out Candu Ventures. What's your biggest business challenge right now?`,
};

const CHIPS = [
  "How fast can I see results?",
  "What does coaching include?",
  "Tell me about pricing",
  "Book a strategy call",
];

const STATS = [
  { icon: "📈", label: "Lead Conversion", from: "~18%",    to: "40–52%"       },
  { icon: "💰", label: "Revenue Unlocked", from: "missed", to: "+$120–200K/yr" },
  { icon: "⚡", label: "Response Time",    from: "hours",  to: "< 90 sec"      },
];

const FEATURES = [
  "Qualifies prospects by industry, revenue & growth goals",
  "Website, WhatsApp & Instagram — all three channels",
  "Captures contact info automatically",
  `Books strategy calls with ${OWNER} directly`,
  "Live in 48 hours, zero tech needed",
];

// ─── HELPERS ────────────────────────────────────────────────────────────────
function useBreakpoint() {
  const get = () => {
    if (typeof window === "undefined") return "desktop";
    const w = window.innerWidth;
    return w < 600 ? "mobile" : w < 960 ? "tablet" : "desktop";
  };
  const [bp, setBp] = useState(get);
  useEffect(() => {
    const fn = () => setBp(get());
    window.addEventListener("resize", fn);
    return () => window.removeEventListener("resize", fn);
  }, []);
  return bp;
}

async function callClaude(messages) {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "anthropic-dangerous-direct-browser-access": "true",
    },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1000,
      system: SYSTEM,
      messages,
    }),
  });
  if (!res.ok) throw new Error("API error");
  const data = await res.json();
  return data.content?.[0]?.text ?? "Sorry, something went wrong.";
}

function ts() {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

// ─── TYPING INDICATOR ────────────────────────────────────────────────────────
function Dots() {
  return (
    <div style={{ display: "flex", gap: 4, padding: "10px 14px", alignItems: "center" }}>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ width: 7, height: 7, borderRadius: "50%", background: "#9ca3af",
          animation: `cv-bounce 1.2s ${i * 0.2}s infinite ease-in-out` }} />
      ))}
    </div>
  );
}

// ─── QUICK REPLY CHIPS ───────────────────────────────────────────────────────
function Chips({ items, onPick, borderColor, textColor }) {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 6 }}>
      {items.map((c) => (
        <button key={c} onClick={() => onPick(c)} style={{
          background: "#fff", border: `1.5px solid ${borderColor || accentA(0.35)}`,
          color: textColor || accent, borderRadius: 20, padding: "5px 12px",
          fontSize: 12, cursor: "pointer", fontFamily: "DM Sans, sans-serif", fontWeight: 500,
          transition: "opacity 0.15s",
        }}>{c}</button>
      ))}
    </div>
  );
}

// ─── WEBSITE CHAT ─────────────────────────────────────────────────────────────
function WebsiteChat({ messages, onSend, loading, showChips, onChip }) {
  const [val, setVal] = useState("");
  const end = useRef(null);
  useEffect(() => end.current?.scrollIntoView({ behavior: "smooth" }), [messages, loading]);
  const send = () => { const t = val.trim(); if (!t) return; setVal(""); onSend(t); };

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", background: "#f3f4f6", borderRadius: "0 0 14px 14px", overflow: "hidden" }}>
      {/* Header */}
      <div style={{ background: "#111", padding: "11px 14px", display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }}>
        <div style={{ width: 34, height: 34, borderRadius: "50%", background: accent, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 800, color: "#fff", flexShrink: 0, fontFamily: "Syne, sans-serif" }}>{INITIALS}</div>
        <div style={{ minWidth: 0 }}>
          <div style={{ color: "#fff", fontWeight: 700, fontSize: 13, fontFamily: "Syne, sans-serif" }}>{AGENT} · {COMPANY}</div>
          <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
            <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#22c55e", flexShrink: 0 }} />
            <span style={{ color: "#9ca3af", fontSize: 11 }}>Online now</span>
          </div>
        </div>
        <span style={{ marginLeft: "auto", color: "#6b7280", cursor: "pointer", fontSize: 20, flexShrink: 0, lineHeight: 1 }}>×</span>
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: "auto", padding: "14px 12px", display: "flex", flexDirection: "column", gap: 10 }}>
        {messages.map((m, i) => (
          <div key={i} style={{ display: "flex", flexDirection: m.role === "user" ? "row-reverse" : "row", gap: 8, animation: "cv-fadeUp 0.22s ease" }}>
            {m.role === "assistant" && (
              <div style={{ width: 26, height: 26, borderRadius: "50%", background: accent, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 9, fontWeight: 800, color: "#fff", flexShrink: 0, alignSelf: "flex-end", fontFamily: "Syne, sans-serif" }}>{INITIALS}</div>
            )}
            <div style={{ maxWidth: "72%", minWidth: 0 }}>
              <div style={{ background: m.role === "user" ? "#111" : "#fff", color: m.role === "user" ? "#fff" : "#111",
                padding: "9px 13px", borderRadius: m.role === "user" ? "18px 18px 4px 18px" : "4px 18px 18px 18px",
                fontSize: 13, lineHeight: 1.55, boxShadow: m.role === "assistant" ? "0 1px 4px rgba(0,0,0,0.08)" : "none",
                fontFamily: "DM Sans, sans-serif", wordBreak: "break-word" }}>{m.content}</div>
              <div style={{ color: "#9ca3af", fontSize: 10, marginTop: 3, textAlign: m.role === "user" ? "right" : "left" }}>{m.time}</div>
            </div>
          </div>
        ))}
        {loading && (
          <div style={{ display: "flex", gap: 8, animation: "cv-fadeUp 0.22s ease" }}>
            <div style={{ width: 26, height: 26, borderRadius: "50%", background: accent, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 9, fontWeight: 800, color: "#fff", flexShrink: 0, alignSelf: "flex-end", fontFamily: "Syne, sans-serif" }}>{INITIALS}</div>
            <div style={{ background: "#fff", borderRadius: "4px 18px 18px 18px", boxShadow: "0 1px 4px rgba(0,0,0,0.08)" }}><Dots /></div>
          </div>
        )}
        {showChips && !loading && <Chips items={CHIPS} onPick={onChip} />}
        <div ref={end} />
      </div>

      {/* Input */}
      <div style={{ padding: "10px 12px", background: "#fff", borderTop: "1px solid #e5e7eb", display: "flex", gap: 8, flexShrink: 0, alignItems: "center" }}>
        <input value={val} onChange={(e) => setVal(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()}
          placeholder="Type a message…" style={{ flex: 1, minWidth: 0, border: "1.5px solid #e5e7eb", borderRadius: 24, padding: "9px 14px", fontSize: 13, outline: "none", fontFamily: "DM Sans, sans-serif", background: "#f9fafb", color: "#111" }} />
        <button onClick={send} style={{ width: 36, height: 36, borderRadius: "50%", background: accent, border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M22 2L11 13" stroke="white" strokeWidth="2.5" strokeLinecap="round"/><path d="M22 2L15 22L11 13L2 9L22 2Z" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
        </button>
      </div>
    </div>
  );
}

// ─── WHATSAPP CHAT ───────────────────────────────────────────────────────────
function WhatsAppChat({ messages, onSend, loading, showChips, onChip }) {
  const [val, setVal] = useState("");
  const end = useRef(null);
  useEffect(() => end.current?.scrollIntoView({ behavior: "smooth" }), [messages, loading]);
  const send = () => { const t = val.trim(); if (!t) return; setVal(""); onSend(t); };

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", background: "#e5ddd5", borderRadius: "0 0 14px 14px", overflow: "hidden" }}>
      {/* Header */}
      <div style={{ background: "#075e54", padding: "10px 14px", display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }}>
        <div style={{ width: 34, height: 34, borderRadius: "50%", background: accent, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 800, color: "#fff", flexShrink: 0, fontFamily: "Syne, sans-serif" }}>{INITIALS}</div>
        <div style={{ minWidth: 0, flex: 1 }}>
          <div style={{ color: "#fff", fontWeight: 700, fontSize: 14, fontFamily: "Syne, sans-serif" }}>{AGENT}</div>
          <div style={{ color: "rgba(255,255,255,0.72)", fontSize: 11 }}>online</div>
        </div>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="rgba(255,255,255,0.8)" style={{ flexShrink: 0 }}>
          <circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/>
        </svg>
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: "auto", padding: "10px 10px", display: "flex", flexDirection: "column", gap: 4 }}>
        <div style={{ display: "flex", justifyContent: "center", margin: "4px 0 8px" }}>
          <span style={{ background: "#d1f4cc", color: "#555", fontSize: 11, padding: "3px 10px", borderRadius: 6 }}>TODAY</span>
        </div>
        {messages.map((m, i) => (
          <div key={i} style={{ display: "flex", justifyContent: m.role === "user" ? "flex-end" : "flex-start", animation: "cv-fadeUp 0.22s ease" }}>
            <div style={{ maxWidth: "74%", minWidth: 0 }}>
              <div style={{ background: m.role === "user" ? "#dcf8c6" : "#fff", color: "#111",
                padding: "7px 10px 14px", borderRadius: m.role === "user" ? "8px 2px 8px 8px" : "2px 8px 8px 8px",
                fontSize: 13, lineHeight: 1.5, boxShadow: "0 1px 2px rgba(0,0,0,0.12)",
                fontFamily: "DM Sans, sans-serif", position: "relative", wordBreak: "break-word" }}>
                {m.content}
                <span style={{ position: "absolute", bottom: 4, right: 8, fontSize: 10,
                  color: m.role === "user" ? "#34b7f1" : "#9ca3af" }}>
                  {m.time}{m.role === "user" ? " ✓✓" : ""}
                </span>
              </div>
            </div>
          </div>
        ))}
        {loading && (
          <div style={{ display: "flex", animation: "cv-fadeUp 0.22s ease" }}>
            <div style={{ background: "#fff", borderRadius: "2px 8px 8px 8px", boxShadow: "0 1px 2px rgba(0,0,0,0.12)" }}><Dots /></div>
          </div>
        )}
        {showChips && !loading && <Chips items={CHIPS} onPick={onChip} borderColor="rgba(7,94,84,0.4)" textColor="#075e54" />}
        <div ref={end} />
      </div>

      {/* Input */}
      <div style={{ padding: "7px 10px", background: "#f0f2f5", display: "flex", gap: 8, alignItems: "center", flexShrink: 0 }}>
        <input value={val} onChange={(e) => setVal(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()}
          placeholder="Type a message" style={{ flex: 1, minWidth: 0, border: "none", borderRadius: 24, padding: "10px 14px", fontSize: 13, outline: "none", fontFamily: "DM Sans, sans-serif", background: "#fff", boxShadow: "0 1px 3px rgba(0,0,0,0.1)", color: "#111" }} />
        <button onClick={send} style={{ width: 40, height: 40, borderRadius: "50%", background: "#00a884", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M22 2L11 13" stroke="white" strokeWidth="2.5" strokeLinecap="round"/><path d="M22 2L15 22L11 13L2 9L22 2Z" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
        </button>
      </div>
    </div>
  );
}

// ─── INSTAGRAM CHAT ──────────────────────────────────────────────────────────
function InstagramChat({ messages, onSend, loading, showChips, onChip }) {
  const [val, setVal] = useState("");
  const end = useRef(null);
  useEffect(() => end.current?.scrollIntoView({ behavior: "smooth" }), [messages, loading]);
  const send = () => { const t = val.trim(); if (!t) return; setVal(""); onSend(t); };
  const igGrad = "linear-gradient(135deg,#f09433,#e6683c,#dc2743,#cc2366,#bc1888)";

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", background: "#fff", borderRadius: "0 0 14px 14px", overflow: "hidden" }}>
      {/* Profile header */}
      <div style={{ background: "#fff", borderBottom: "1px solid #efefef", padding: "10px 14px", flexShrink: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 38, height: 38, borderRadius: "50%", background: igGrad, padding: 2, flexShrink: 0 }}>
            <div style={{ width: "100%", height: "100%", borderRadius: "50%", background: "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <div style={{ width: 30, height: 30, borderRadius: "50%", background: igGrad, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 800, color: "#fff", fontFamily: "Syne, sans-serif" }}>{INITIALS}</div>
            </div>
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontWeight: 700, fontSize: 13, color: "#111", fontFamily: "Syne, sans-serif" }}>{IG}</div>
            <div style={{ color: "#8e8e8e", fontSize: 11 }}>{COMPANY} · Active now</div>
          </div>
          <div style={{ marginLeft: "auto", display: "flex", gap: 14, flexShrink: 0 }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#111" strokeWidth="2" strokeLinecap="round"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6A19.79 19.79 0 012.12 4.18 2 2 0 014.11 2h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"/></svg>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#111" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: "auto", padding: "14px 12px", display: "flex", flexDirection: "column", gap: 10 }}>
        {messages.map((m, i) => (
          <div key={i} style={{ display: "flex", flexDirection: m.role === "user" ? "row-reverse" : "row", gap: 8, alignItems: "flex-end", animation: "cv-fadeUp 0.22s ease" }}>
            {m.role === "assistant" && (
              <div style={{ width: 24, height: 24, borderRadius: "50%", background: igGrad, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 8, fontWeight: 800, color: "#fff", flexShrink: 0, fontFamily: "Syne, sans-serif" }}>{INITIALS}</div>
            )}
            <div style={{ maxWidth: "70%", minWidth: 0 }}>
              <div style={{ background: m.role === "user" ? "#3797f0" : "#efefef", color: m.role === "user" ? "#fff" : "#111",
                padding: "10px 14px", borderRadius: m.role === "user" ? "22px 22px 4px 22px" : "4px 22px 22px 22px",
                fontSize: 13.5, lineHeight: 1.5, fontFamily: "DM Sans, sans-serif", wordBreak: "break-word" }}>{m.content}</div>
            </div>
          </div>
        ))}
        {loading && (
          <div style={{ display: "flex", gap: 8, alignItems: "flex-end", animation: "cv-fadeUp 0.22s ease" }}>
            <div style={{ width: 24, height: 24, borderRadius: "50%", background: igGrad, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 8, fontWeight: 800, color: "#fff", flexShrink: 0 }}>CV</div>
            <div style={{ background: "#efefef", borderRadius: "4px 22px 22px 22px" }}><Dots /></div>
          </div>
        )}
        {showChips && !loading && <Chips items={CHIPS} onPick={onChip} borderColor="rgba(55,151,240,0.3)" textColor="#3797f0" />}
        <div ref={end} />
      </div>

      {/* Input */}
      <div style={{ padding: "10px 12px", borderTop: "1px solid #dbdbdb", background: "#fff", display: "flex", gap: 10, alignItems: "center", flexShrink: 0 }}>
        <input value={val} onChange={(e) => setVal(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()}
          placeholder="Message…" style={{ flex: 1, minWidth: 0, border: "1px solid #dbdbdb", borderRadius: 24, padding: "9px 14px", fontSize: 14, outline: "none", fontFamily: "DM Sans, sans-serif", color: "#111" }} />
        {val.trim()
          ? <button onClick={send} style={{ background: "none", border: "none", cursor: "pointer", color: "#3797f0", fontWeight: 700, fontSize: 14, flexShrink: 0, fontFamily: "DM Sans, sans-serif", padding: 0 }}>Send</button>
          : <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#8e8e8e" strokeWidth="2" strokeLinecap="round" style={{ flexShrink: 0 }}><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/></svg>
        }
      </div>
    </div>
  );
}

// ─── TOAST ────────────────────────────────────────────────────────────────────
function Toast({ visible, onClose }) {
  return (
    <div style={{
      position: "fixed", top: 22, right: 22, zIndex: 9999,
      background: "#0c1422", border: "1.5px solid #22c55e",
      borderRadius: 14, padding: "14px 18px", width: 270,
      transform: visible ? "translateX(0)" : "translateX(130%)",
      transition: "transform 0.38s cubic-bezier(0.34,1.56,0.64,1)",
      boxShadow: "0 6px 32px rgba(0,0,0,0.45)",
    }}>
      <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
        <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#22c55e", marginTop: 5, flexShrink: 0, animation: "cv-pulse 2s infinite" }} />
        <div style={{ minWidth: 0 }}>
          <div style={{ color: "#22c55e", fontWeight: 700, fontSize: 13, fontFamily: "Syne, sans-serif" }}>Lead Captured!</div>
          <div style={{ color: "#9ca3af", fontSize: 12, marginTop: 3, fontFamily: "DM Sans, sans-serif" }}>{OWNER} has been notified 🎯</div>
        </div>
        <button onClick={onClose} style={{ background: "none", border: "none", color: "#4a6070", cursor: "pointer", flexShrink: 0, fontSize: 18, padding: 0, lineHeight: 1, marginLeft: "auto" }}>×</button>
      </div>
    </div>
  );
}

// ─── MAIN ─────────────────────────────────────────────────────────────────────
export default function CanduVenturesDemo() {
  const bp       = useBreakpoint();
  const isMobile = bp === "mobile";
  const isTablet = bp === "tablet";

  const [tab, setTab]   = useState("website");
  const [toast, setToast] = useState(false);

  const mkHistory = (ch) => [{ role: "assistant", content: OPENERS[ch], time: ts() }];
  const [hist, setHist] = useState({
    website: mkHistory("website"),
    whatsapp: mkHistory("whatsapp"),
    instagram: mkHistory("instagram"),
  });
  const histRef = useRef(hist);

  const [busy, setBusy]   = useState({ website: false, whatsapp: false, instagram: false });
  const [chips, setChips] = useState({ website: true, whatsapp: true, instagram: true });

  const fireToast = useCallback(() => {
    setToast(true);
    setTimeout(() => setToast(false), 4500);
  }, []);

  const send = useCallback(async (ch, text) => {
    setChips((p) => ({ ...p, [ch]: false }));
    const userMsg  = { role: "user", content: text, time: ts() };
    const snapshot = histRef.current[ch];

    setHist((p) => {
      const next = { ...p, [ch]: [...p[ch], userMsg] };
      histRef.current = next;
      return next;
    });
    setBusy((p) => ({ ...p, [ch]: true }));

    try {
      const apiMsgs = [...snapshot, userMsg].map(({ role, content }) => ({ role, content }));
      const reply   = await callClaude(apiMsgs);
      const botMsg  = { role: "assistant", content: reply, time: ts() };
      setHist((p) => {
        const next = { ...p, [ch]: [...p[ch], botMsg] };
        histRef.current = next;
        return next;
      });
      if (reply.includes("✅") || /notified/i.test(reply)) fireToast();
    } catch {
      const errMsg = { role: "assistant", content: "I'm having trouble connecting right now. Please try again!", time: ts() };
      setHist((p) => {
        const next = { ...p, [ch]: [...p[ch], errMsg] };
        histRef.current = next;
        return next;
      });
    } finally {
      setBusy((p) => ({ ...p, [ch]: false }));
    }
  }, [fireToast]);

  const handleChip = useCallback((ch, c) => send(ch, c), [send]);

  // Layout vars
  const pad        = isMobile ? "18px 14px" : isTablet ? "28px 22px" : "44px 48px";
  const chatH      = isMobile ? 455 : isTablet ? 500 : 570;
  const cols       = isMobile ? "1fr" : "1fr 1fr";
  const statsGrid  = isMobile ? "1fr" : "repeat(3, 1fr)";
  const headSize   = isMobile ? 30 : isTablet ? 34 : 40;

  const TABS = [
    { key: "website",   icon: "🌐", label: "Website"   },
    { key: "whatsapp",  icon: "💬", label: "WhatsApp"  },
    { key: "instagram", icon: "📸", label: "Instagram" },
  ];

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Sans:wght@400;500&display=swap');
        *{box-sizing:border-box;}
        body{margin:0;}
        @keyframes cv-shimmer{0%{background-position:200% center}100%{background-position:-200% center}}
        @keyframes cv-bounce{0%,100%{transform:translateY(0);opacity:.45}50%{transform:translateY(-5px);opacity:1}}
        @keyframes cv-fadeUp{from{transform:translateY(7px);opacity:0}to{transform:translateY(0);opacity:1}}
        @keyframes cv-pulse{0%,100%{opacity:1}50%{opacity:.3}}
        ::-webkit-scrollbar{width:3px}
        ::-webkit-scrollbar-track{background:transparent}
        ::-webkit-scrollbar-thumb{background:rgba(255,255,255,0.12);border-radius:2px}
      `}</style>

      <Toast visible={toast} onClose={() => setToast(false)} />

      <div style={{ minHeight: "100vh", background: "#060a12", fontFamily: "DM Sans, sans-serif", padding: pad }}>
        <div style={{ maxWidth: 1160, margin: "0 auto", display: "grid", gridTemplateColumns: cols, gap: isMobile ? 30 : 40, alignItems: "start" }}>

          {/* ════ LEFT ════ */}
          <div style={{ position: isMobile ? "static" : "sticky", top: 32 }}>

            {/* Logo bar */}
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 30, flexWrap: "wrap" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div style={{ width: 30, height: 30, background: "#c9a227", borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 800, color: "#fff", fontFamily: "Syne, sans-serif", flexShrink: 0 }}>OX</div>
                <span style={{ color: "#4a6070", fontSize: 13 }}>×</span>
                <span style={{ color: "#e2e8f0", fontFamily: "Syne, sans-serif", fontWeight: 700, fontSize: 15 }}>{COMPANY}</span>
              </div>
              <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 6, background: "rgba(34,197,94,0.1)", border: "1px solid rgba(34,197,94,0.28)", borderRadius: 20, padding: "4px 11px", flexShrink: 0 }}>
                <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#22c55e", animation: "cv-pulse 2s infinite", flexShrink: 0 }} />
                <span style={{ color: "#22c55e", fontSize: 11, fontWeight: 700, fontFamily: "Syne, sans-serif", letterSpacing: "0.04em" }}>LIVE DEMO</span>
              </div>
            </div>

            {/* Headline */}
            <div style={{ marginBottom: 16 }}>
              <h1 style={{ margin: 0, fontFamily: "Syne, sans-serif", fontWeight: 800, lineHeight: 1.12, fontSize: headSize }}>
                <span style={{ color: "#f1f5f9", display: "block" }}>Your AI Business Coach,</span>
                <span style={{
                  display: "block",
                  background: `linear-gradient(90deg, ${accent} 0%, ${accentA(0.55)} 40%, ${accent} 80%)`,
                  backgroundSize: "200% auto",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                  animation: "cv-shimmer 3s linear infinite",
                }}>Accelerating Profits 24/7.</span>
              </h1>
            </div>

            {/* Subheadline */}
            <p style={{ color: "#4a6070", fontSize: 14.5, lineHeight: 1.7, margin: "0 0 28px", fontFamily: "DM Sans, sans-serif" }}>
              Vance qualifies every prospect instantly — uncovering their biggest business challenges and booking strategy sessions with Coach Doug around the clock, so no revenue opportunity ever goes cold.
            </p>

            {/* Stats */}
            <div style={{ display: "grid", gridTemplateColumns: statsGrid, gap: 10, marginBottom: 26 }}>
              {STATS.map((s) => (
                <div key={s.label} style={{ background: "#0c1422", border: "1px solid #1a2840", borderRadius: 12, padding: "14px 16px" }}>
                  <div style={{ fontSize: 18, marginBottom: 5 }}>{s.icon}</div>
                  <div style={{ color: "#4a6070", fontSize: 10, fontWeight: 700, fontFamily: "Syne, sans-serif", marginBottom: 5, textTransform: "uppercase", letterSpacing: "0.06em" }}>{s.label}</div>
                  <div style={{ color: "#253548", textDecoration: "line-through", fontSize: 12, marginBottom: 2, fontFamily: "DM Sans, sans-serif" }}>{s.from}</div>
                  <div style={{ color: accent, fontWeight: 800, fontSize: 16, fontFamily: "Syne, sans-serif" }}>{s.to}</div>
                </div>
              ))}
            </div>

            {/* Features */}
            <div style={{ marginBottom: 28 }}>
              {FEATURES.map((f) => (
                <div key={f} style={{ display: "flex", gap: 10, alignItems: "flex-start", marginBottom: 10 }}>
                  <span style={{ fontSize: 14, flexShrink: 0, marginTop: 2 }}>✅</span>
                  <span style={{ color: "#cbd5e1", fontSize: 14, lineHeight: 1.55, minWidth: 0, fontFamily: "DM Sans, sans-serif" }}>{f}</span>
                </div>
              ))}
            </div>

            {/* CTA */}
            <div style={{ background: "#0c1422", border: "1px solid #1a2840", borderRadius: 14, padding: "20px 22px" }}>
              <p style={{ color: "#6b7280", fontSize: 13.5, margin: "0 0 14px", fontFamily: "DM Sans, sans-serif" }}>
                Ready to deploy this for <strong style={{ color: "#e2e8f0" }}>{COMPANY}</strong>?
              </p>
              <a href={CAL_URL} target="_blank" rel="noreferrer" style={{
                display: "inline-flex", alignItems: "center", gap: 6,
                background: accent, color: "#fff", borderRadius: 9, padding: "12px 20px",
                fontSize: 14, fontWeight: 700, fontFamily: "Syne, sans-serif",
                textDecoration: "none", transition: "opacity 0.18s",
              }}>
                Book a Call with {OWNER} →
              </a>
            </div>

          </div>

          {/* ════ RIGHT ════ */}
          <div>
            <div style={{ background: "#0c1422", border: "1px solid #1a2840", borderRadius: 16, overflow: "hidden" }}>

              {/* Tab bar */}
              <div style={{ background: "#f8f9fb", display: "flex" }}>
                {TABS.map((t) => {
                  const active = tab === t.key;
                  return (
                    <button key={t.key} onClick={() => setTab(t.key)} style={{
                      flex: 1, background: active ? "#f0f4f8" : "transparent",
                      border: "none", borderBottom: active ? `3px solid ${accent}` : "3px solid transparent",
                      padding: "12px 6px", cursor: "pointer",
                      display: "flex", alignItems: "center", justifyContent: "center", gap: 5,
                      transition: "all 0.14s",
                      color: active ? accent : "#8a9ab0",
                      fontFamily: "Syne, sans-serif", fontWeight: 700, fontSize: 12.5,
                    }}>
                      <span style={{ fontSize: 17, flexShrink: 0 }}>{t.icon}</span>
                      {!isMobile && <span>{t.label}</span>}
                    </button>
                  );
                })}
              </div>

              {/* Chat panels */}
              <div style={{ height: chatH }}>
                {tab === "website" && (
                  <WebsiteChat
                    messages={hist.website}
                    onSend={(t) => send("website", t)}
                    loading={busy.website}
                    showChips={chips.website}
                    onChip={(c) => handleChip("website", c)}
                  />
                )}
                {tab === "whatsapp" && (
                  <WhatsAppChat
                    messages={hist.whatsapp}
                    onSend={(t) => send("whatsapp", t)}
                    loading={busy.whatsapp}
                    showChips={chips.whatsapp}
                    onChip={(c) => handleChip("whatsapp", c)}
                  />
                )}
                {tab === "instagram" && (
                  <InstagramChat
                    messages={hist.instagram}
                    onSend={(t) => send("instagram", t)}
                    loading={busy.instagram}
                    showChips={chips.instagram}
                    onChip={(c) => handleChip("instagram", c)}
                  />
                )}
              </div>
            </div>

            {/* Live indicator */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, marginTop: 12 }}>
              <div style={{ width: 7, height: 7, borderRadius: "50%", background: "#22c55e", animation: "cv-pulse 2s infinite", flexShrink: 0 }} />
              <span style={{ color: "#4a6070", fontSize: 12, fontFamily: "DM Sans, sans-serif" }}>Live AI · type or tap a suggestion</span>
            </div>
          </div>

        </div>
      </div>
    </>
  );
}
