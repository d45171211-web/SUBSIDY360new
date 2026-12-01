import { useState, useEffect, useRef } from "react";
import { STORY_CHAPTERS } from "../data/story.js";
import { useCountUp } from "../components/useCountUp.js";

export function Story({ go }) {
  const [lang, setLang] = useState("en");
  const [revealed, setRevealed] = useState(() => new Set([STORY_CHAPTERS[0].schemeId]));
  const cardRefs = useRef({});

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") {
      setRevealed(new Set(STORY_CHAPTERS.map(c => c.schemeId)));
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.dataset.storyId;
            if (id) {
              setRevealed(prev => (prev.has(id) ? prev : new Set([...prev, id])));
            }
          }
        });
      },
      { threshold: 0.2 }
    );
    Object.values(cardRefs.current).forEach((el) => el && obs.observe(el));
    return () => obs.disconnect();
  }, []);

  const targetTotal = STORY_CHAPTERS
    .filter(c => revealed.has(c.schemeId))
    .reduce((sum, c) => sum + c.amountNum, 0);
  const animatedTotal = useCountUp(targetTotal, 700, true);

  return (
    <div className="fadein" style={{ padding: "28px 0 44px", maxWidth: 860, margin: "0 auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12, marginBottom: 14 }}>
        <div>
          <div className="eyebrow gold" style={{ marginBottom: 6 }}>
            {lang === "hi" ? "एक परिवार · चार योजनाएँ" : "One Family · Four Schemes"}
          </div>
          <h2 className="sec" style={{ fontSize: "clamp(23px, 3.6vw, 32px)" }}>
            {lang === "hi" ? "सरकारी सहायता जीवन के हर स्तर पर कैसे जुड़ती है" : "How four public schemes stack for one rural household"}
          </h2>
        </div>
        <div style={{ display: "flex", gap: 6 }} role="group" aria-label="Language switch">
          <button type="button" className={`chip ${lang === "en" ? "on" : ""}`} onClick={() => setLang("en")} style={{ minHeight: 44 }}>English</button>
          <button type="button" className={`chip ${lang === "hi" ? "on" : ""}`} onClick={() => setLang("hi")} style={{ minHeight: 44 }}>हिंदी</button>
        </div>
      </div>

      <p className="sub" style={{ fontSize: 15, marginBottom: 18 }}>
        {lang === "hi"
          ? "नीचे स्क्रॉल करें और देखें कि एक छोटे किसान परिवार को आय, आवास, स्वास्थ्य और सौर ऊर्जा में कितनी सहायता मिल सकती है।"
          : "Scroll down to watch how an illustrative small-farmer household stacks non-overlapping support across income, housing, health cover, and solar power."}
      </p>

      {/* Sticky Running Total Counter */}
      <div
        className="panel"
        style={{
          position: "sticky",
          top: 66,
          zIndex: 20,
          padding: "14px 18px",
          marginBottom: 22,
          borderLeft: "4px solid #1B7F3B",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 10,
        }}
      >
        <div>
          <div className="tt" style={{ fontSize: 11 }}>
            {lang === "hi" ? "कुल संयुक्त सहायता और सुरक्षा (स्क्रॉल अनुसार)" : "COMBINED SUPPORT & RISK COVER UNLOCKED"}
          </div>
          <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 2 }}>
            {revealed.size} / {STORY_CHAPTERS.length} {lang === "hi" ? "योजनाएँ सक्रिय" : "schemes shown"} · {lang === "hi" ? "नकद + अनुदान + बीमा कवर" : "Cash + housing grant + health cover + solar subsidy"}
          </div>
        </div>
        <div className="mono" style={{ fontSize: "clamp(22px, 4vw, 30px)", fontWeight: 700, color: "#1B7F3B" }}>
          ₹{Math.round(animatedTotal).toLocaleString("en-IN")}
        </div>
      </div>

      {/* Scroll-triggered Story Chapters */}
      <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        {STORY_CHAPTERS.map((ch) => {
          const isShown = revealed.has(ch.schemeId);
          return (
            <article
              key={ch.schemeId}
              data-story-id={ch.schemeId}
              ref={(el) => { cardRefs.current[ch.schemeId] = el; }}
              className={`panel story-card ${isShown ? "in-view" : ""}`}
              style={{
                padding: "22px 20px",
                borderLeft: isShown ? "4px solid #1B7F3B" : "4px solid var(--line)",
                display: "flex",
                flexDirection: "column",
                gap: 10,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
                <span className="eyebrow em">{lang === "hi" ? ch.layerHi : ch.layer}</span>
                <span className="badge b-official">{lang === "hi" ? ch.amountLabelHi : ch.amountLabel}</span>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <span style={{ fontSize: 30 }} aria-hidden="true">{ch.icon}</span>
                <div>
                  <h3 className="sec" style={{ fontSize: "clamp(18px, 2.8vw, 22px)" }}>
                    {lang === "hi" ? ch.titleHi : ch.title}
                  </h3>
                  <div className="mono" style={{ fontSize: 12.5, color: "var(--gold)", fontWeight: 600 }}>
                    {lang === "hi" ? ch.subAmountHi : ch.subAmount}
                  </div>
                </div>
              </div>

              <p style={{ fontSize: 15, color: "var(--txt)", lineHeight: 1.6 }}>
                {lang === "hi" ? ch.textHi : ch.text}
              </p>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10, paddingTop: 6, borderTop: "1px solid var(--line)" }}>
                <a
                  href={ch.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ fontSize: 12.5, color: "var(--cy)", fontWeight: 600, textDecoration: "underline" }}
                >
                  {lang === "hi" ? "आधिकारिक स्रोत:" : "Official source:"} {ch.sourceLabel} ↗
                </a>
                <button
                  type="button"
                  className="btn ghost"
                  style={{ minHeight: 44 }}
                  onClick={() => go("intel", ch.schemeId)}
                >
                  {lang === "hi" ? "विवरण देखें →" : "Inspect scheme dossier →"}
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* End CTA */}
      <div className="panel lt" style={{ padding: 24, marginTop: 24, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 14 }}>
        <div>
          <div className="eyebrow" style={{ color: "#FFFFFF", marginBottom: 6 }}>
            {lang === "hi" ? "अगला कदम" : "Next step"}
          </div>
          <div style={{ fontFamily: "var(--serif)", fontSize: 20, fontWeight: 700, color: "#FFFFFF" }}>
            {lang === "hi" ? "जाँचें कि आप इनमें से किन योजनाओं के पात्र हो सकते हैं" : "Ready to check your own household profile?"}
          </div>
        </div>
        <button
          type="button"
          className="btn pri"
          style={{ minHeight: 44, background: "#14281E", color: "#FFFFFF", border: "1px solid rgba(255,255,255,0.4)" }}
          onClick={() => go("eligibility")}
        >
          {lang === "hi" ? "जानें आप किसके पात्र हैं →" : "See which of these you qualify for →"}
        </button>
      </div>
    </div>
  );
}
