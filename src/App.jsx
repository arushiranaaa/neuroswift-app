import { useState, useEffect } from "react";

// ─── Brand Tokens ──────────────────────────────────────────────────────────
const BURNT_ORANGE = "#C05621";
const ORANGE_LIGHT = "#DD6B20";
const CHARCOAL = "#1A1A1A";
const CHARCOAL_SOFT = "#2D2D2D";
const SLATE = "#4A5568";
const BONE = "#FAFAF8";
const CARD_BG = "#FFFFFF";
const BORDER = "#E8E4DF";
const SUCCESS_GREEN = "#276749";
const WARN_AMBER = "#B7791F";
const DANGER_RED = "#C53030";
const CRITICAL_RED = "#742A2A";

// ─── Mortality Data ────────────────────────────────────────────────────────
const MORTALITY = [
  { score: 0, pct: 0,   label: "Minimal Risk",    color: SUCCESS_GREEN, bg: "#F0FFF4" },
  { score: 1, pct: 13,  label: "Low Risk",         color: "#2F855A",    bg: "#F0FFF4" },
  { score: 2, pct: 26,  label: "Moderate Risk",    color: WARN_AMBER,   bg: "#FFFBEB" },
  { score: 3, pct: 72,  label: "High Risk",        color: "#C05621",    bg: "#FFF5F0" },
  { score: 4, pct: 97,  label: "Critical Risk",    color: DANGER_RED,   bg: "#FFF5F5" },
  { score: 5, pct: 100, label: "Extreme Risk",     color: CRITICAL_RED, bg: "#FFF5F5" },
  { score: 6, pct: 100, label: "Extreme Risk",     color: CRITICAL_RED, bg: "#FFF5F5" },
];

// ─── GCS Definitions ──────────────────────────────────────────────────────
const EYE_OPTIONS = [
  { value: 4, label: "Spontaneous", desc: "Opens eyes without stimulation" },
  { value: 3, label: "To Sound",    desc: "Opens eyes to verbal command" },
  { value: 2, label: "To Pressure", desc: "Opens eyes to pain stimulus" },
  { value: 1, label: "None",        desc: "No eye opening response" },
];
const VERBAL_OPTIONS = [
  { value: 5, label: "Oriented",        desc: "Knows who/where they are" },
  { value: 4, label: "Confused",        desc: "Converses but disoriented" },
  { value: 3, label: "Inappropriate",   desc: "Recognizable words only" },
  { value: 2, label: "Incomprehensible",desc: "Moaning, no words" },
  { value: 1, label: "None",            desc: "No verbal response" },
];
const MOTOR_OPTIONS = [
  { value: 6, label: "Obeys Commands",   desc: "Follows motor commands" },
  { value: 5, label: "Localizes Pain",   desc: "Purposeful response to pain" },
  { value: 4, label: "Withdrawal",       desc: "Pulls away from pain" },
  { value: 3, label: "Abnormal Flexion", desc: "Decorticate posturing" },
  { value: 2, label: "Extension",        desc: "Decerebrate posturing" },
  { value: 1, label: "None",             desc: "No motor response" },
];

function gcsSeverity(total) {
  if (total >= 13) return { label: "Mild", color: SUCCESS_GREEN, bg: "#F0FFF4" };
  if (total >= 9)  return { label: "Moderate", color: WARN_AMBER, bg: "#FFFBEB" };
  return { label: "Severe / Coma", color: DANGER_RED, bg: "#FFF5F5" };
}

function gcsToIchPoints(gcs) {
  if (gcs <= 4)  return 2;
  if (gcs <= 12) return 1;
  return 0;
}

// ─── Sub-components ────────────────────────────────────────────────────────
function GCSSelector({ label, options, value, onChange }) {
  return (
    <div style={{ marginBottom: 20 }}>
      <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: SLATE, marginBottom: 8 }}>
        {label}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        {options.map(opt => {
          const active = value === opt.value;
          return (
            <button
              key={opt.value}
              onClick={() => onChange(opt.value)}
              title={opt.desc}
              style={{
                padding: "8px 14px",
                borderRadius: 8,
                border: active ? `2px solid ${BURNT_ORANGE}` : `1.5px solid ${BORDER}`,
                background: active ? BURNT_ORANGE : CARD_BG,
                color: active ? "#fff" : CHARCOAL,
                fontSize: 13,
                fontWeight: active ? 700 : 500,
                cursor: "pointer",
                transition: "all 0.18s ease",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                minWidth: 80,
                boxShadow: active ? `0 2px 12px ${BURNT_ORANGE}44` : "none",
              }}
            >
              <span style={{ fontSize: 16, fontWeight: 800, lineHeight: 1 }}>{opt.value}</span>
              <span style={{ fontSize: 11, marginTop: 2, opacity: active ? 1 : 0.7 }}>{opt.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function ToggleRow({ label, sub, value, onChange }) {
  return (
    <div style={{
      display: "flex", alignItems: "center", justifyContent: "space-between",
      padding: "14px 18px", borderRadius: 10,
      border: `1.5px solid ${value ? BURNT_ORANGE + "66" : BORDER}`,
      background: value ? "#FFF5F0" : CARD_BG,
      marginBottom: 10, transition: "all 0.2s ease",
    }}>
      <div>
        <div style={{ fontSize: 14, fontWeight: 600, color: CHARCOAL }}>{label}</div>
        {sub && <div style={{ fontSize: 12, color: SLATE, marginTop: 2 }}>{sub}</div>}
      </div>
      <div style={{ display: "flex", gap: 6 }}>
        {["Yes", "No"].map(opt => {
          const isActive = (opt === "Yes") === value;
          return (
            <button
              key={opt}
              onClick={() => onChange(opt === "Yes")}
              style={{
                padding: "6px 16px",
                borderRadius: 6,
                border: isActive ? `2px solid ${BURNT_ORANGE}` : `1.5px solid ${BORDER}`,
                background: isActive ? BURNT_ORANGE : CARD_BG,
                color: isActive ? "#fff" : SLATE,
                fontSize: 13, fontWeight: isActive ? 700 : 500,
                cursor: "pointer", transition: "all 0.15s",
              }}
            >
              {opt}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function ScoreRow({ label, pts, maxPts }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 0", borderBottom: `1px solid ${BORDER}` }}>
      <span style={{ fontSize: 13, color: CHARCOAL_SOFT }}>{label}</span>
      <span style={{
        fontWeight: 800, fontSize: 14,
        color: pts > 0 ? BURNT_ORANGE : SLATE,
        background: pts > 0 ? "#FFF5F0" : "#F7F7F7",
        padding: "3px 12px", borderRadius: 20,
        border: `1.5px solid ${pts > 0 ? BURNT_ORANGE + "44" : BORDER}`,
      }}>
        {pts} / {maxPts}
      </span>
    </div>
  );
}

// ─── Main App ──────────────────────────────────────────────────────────────
export default function App() {
  const [eye,    setEye]    = useState(4);
  const [verbal, setVerbal] = useState(5);
  const [motor,  setMotor]  = useState(6);
  const [volume, setVolume] = useState(false);   // true = ≥30 cm³
  const [ivh,    setIvh]    = useState(false);
  const [infra,  setInfra]  = useState(false);
  const [oldAge, setOldAge] = useState(false);   // true = ≥80 yrs
  const [activeTab, setActiveTab] = useState("gcs"); // gcs | ich | info

  const gcsTotal = eye + verbal + motor;
  const severity = gcsSeverity(gcsTotal);
  const gcsPoints = gcsToIchPoints(gcsTotal);

  const ichScore =
    gcsPoints +
    (volume ? 1 : 0) +
    (ivh    ? 1 : 0) +
    (infra  ? 1 : 0) +
    (oldAge ? 1 : 0);

  const mortality = MORTALITY[Math.min(ichScore, 6)];

  // Animated score display
  const [displayScore, setDisplayScore] = useState(ichScore);
  useEffect(() => { setDisplayScore(ichScore); }, [ichScore]);

  const navItem = (id, label) => (
    <button
      onClick={() => setActiveTab(id)}
      style={{
        padding: "10px 20px",
        border: "none",
        borderBottom: activeTab === id ? `3px solid ${BURNT_ORANGE}` : "3px solid transparent",
        background: "none",
        color: activeTab === id ? BURNT_ORANGE : SLATE,
        fontWeight: activeTab === id ? 700 : 500,
        fontSize: 14, cursor: "pointer",
        transition: "all 0.15s",
        letterSpacing: "0.02em",
      }}
    >
      {label}
    </button>
  );

  return (
    <div style={{ minHeight: "100vh", background: BONE, fontFamily: "'Georgia', 'Times New Roman', serif" }}>
      {/* ── NavBar ── */}
      <header style={{
        background: CARD_BG,
        borderBottom: `3px solid ${BURNT_ORANGE}`,
        padding: "0 24px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        boxShadow: "0 2px 16px rgba(0,0,0,0.07)",
        position: "sticky", top: 0, zIndex: 100,
        minHeight: 70,
      }}>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 0 }}>
            <span style={{
              fontSize: 28, fontWeight: 900, letterSpacing: "-0.02em",
              color: BURNT_ORANGE, fontFamily: "'Georgia', serif",
              textShadow: "1px 1px 0px rgba(192,86,33,0.15)"
            }}>
              NeuroSwift
            </span>
            <span style={{ fontSize: 28, fontWeight: 900, color: CHARCOAL, letterSpacing: "-0.02em" }}>.AI</span>
          </div>
          <div style={{ fontSize: 10.5, color: SLATE, letterSpacing: "0.08em", textTransform: "uppercase", fontFamily: "system-ui, sans-serif", marginTop: -2 }}>
            The intelligent edge in intracranial diagnostics
          </div>
        </div>
        {/* Live Score Badge */}
        <div style={{
          background: mortality.bg,
          border: `2px solid ${mortality.color}`,
          borderRadius: 12, padding: "8px 18px",
          display: "flex", flexDirection: "column", alignItems: "center",
          minWidth: 110,
        }}>
          <span style={{ fontSize: 10, letterSpacing: "0.1em", textTransform: "uppercase", color: mortality.color, fontFamily: "system-ui", fontWeight: 700 }}>ICH Score</span>
          <span style={{ fontSize: 28, fontWeight: 900, color: mortality.color, lineHeight: 1.1 }}>{displayScore}</span>
          <span style={{ fontSize: 10, color: mortality.color, fontFamily: "system-ui", fontWeight: 600 }}>{mortality.pct}% 30-day mortality</span>
        </div>
      </header>

      {/* ── Tab Bar ── */}
      <div style={{ background: CARD_BG, borderBottom: `1px solid ${BORDER}`, display: "flex", paddingLeft: 16, fontFamily: "system-ui, sans-serif" }}>
        {navItem("gcs", "⚡ GCS Calculator")}
        {navItem("ich", "🧠 ICH Score")}
        {navItem("info", "📋 Clinical Guide")}
      </div>

      <main style={{ maxWidth: 900, margin: "0 auto", padding: "28px 16px 60px" }}>

        {/* ════════════════ GCS TAB ════════════════ */}
        {activeTab === "gcs" && (
          <div>
            <SectionHeader
              title="Glasgow Coma Scale Calculator"
              sub="Select the best response in each category. Total score auto-calculates."
            />
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
              {/* Left: selectors */}
              <div style={{ background: CARD_BG, borderRadius: 14, padding: 24, border: `1px solid ${BORDER}`, boxShadow: "0 2px 10px rgba(0,0,0,0.04)" }}>
                <GCSSelector label="👁 Eye Opening (E)" options={EYE_OPTIONS}    value={eye}    onChange={setEye} />
                <GCSSelector label="🗣 Verbal Response (V)" options={VERBAL_OPTIONS} value={verbal} onChange={setVerbal} />
                <GCSSelector label="✋ Motor Response (M)" options={MOTOR_OPTIONS}  value={motor}  onChange={setMotor} />
              </div>
              {/* Right: result */}
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                {/* Total Score */}
                <div style={{
                  background: CARD_BG, borderRadius: 14, padding: 24,
                  border: `2px solid ${severity.color}44`,
                  boxShadow: `0 4px 20px ${severity.color}22`,
                  textAlign: "center",
                }}>
                  <div style={{ fontSize: 11, letterSpacing: "0.12em", textTransform: "uppercase", color: SLATE, fontFamily: "system-ui", marginBottom: 6 }}>Total GCS Score</div>
                  <div style={{ fontSize: 72, fontWeight: 900, color: severity.color, lineHeight: 1 }}>{gcsTotal}</div>
                  <div style={{ fontSize: 13, color: SLATE, marginTop: 4, fontFamily: "system-ui" }}>out of 15</div>
                  <div style={{
                    display: "inline-block", marginTop: 12,
                    padding: "6px 18px", borderRadius: 30,
                    background: severity.bg,
                    color: severity.color,
                    fontSize: 13, fontWeight: 700, fontFamily: "system-ui",
                    border: `1.5px solid ${severity.color}66`
                  }}>
                    {severity.label} Brain Injury
                  </div>
                </div>

                {/* Breakdown */}
                <div style={{ background: CARD_BG, borderRadius: 14, padding: 20, border: `1px solid ${BORDER}` }}>
                  <div style={{ fontSize: 11, letterSpacing: "0.1em", textTransform: "uppercase", color: SLATE, fontFamily: "system-ui", fontWeight: 700, marginBottom: 12 }}>Score Breakdown</div>
                  {[
                    { label: `Eye (E)`,    val: eye,    max: 4 },
                    { label: `Verbal (V)`, val: verbal, max: 5 },
                    { label: `Motor (M)`,  val: motor,  max: 6 },
                  ].map(r => (
                    <div key={r.label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderBottom: `1px solid ${BORDER}` }}>
                      <span style={{ fontSize: 13, fontFamily: "system-ui", color: CHARCOAL }}>{r.label}</span>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <div style={{ height: 6, width: 80, background: BORDER, borderRadius: 4, overflow: "hidden" }}>
                          <div style={{ height: "100%", width: `${(r.val / r.max) * 100}%`, background: BURNT_ORANGE, borderRadius: 4, transition: "width 0.3s ease" }} />
                        </div>
                        <span style={{ fontSize: 14, fontWeight: 700, color: BURNT_ORANGE, fontFamily: "system-ui", minWidth: 30, textAlign: "right" }}>{r.val}/{r.max}</span>
                      </div>
                    </div>
                  ))}
                  <div style={{ marginTop: 14, padding: "10px 14px", background: "#FFF5F0", borderRadius: 8, border: `1px solid ${BURNT_ORANGE}33` }}>
                    <span style={{ fontSize: 12, fontFamily: "system-ui", color: SLATE }}>ICH Score contribution from GCS: </span>
                    <span style={{ fontWeight: 800, color: BURNT_ORANGE, fontSize: 14 }}>{gcsPoints} point{gcsPoints !== 1 ? "s" : ""}</span>
                    <span style={{ fontSize: 11, color: SLATE, fontFamily: "system-ui", display: "block", marginTop: 3 }}>
                      {gcsTotal <= 4 ? "GCS 3–4 → +2 pts (highest weight)" : gcsTotal <= 12 ? "GCS 5–12 → +1 pt" : "GCS 13–15 → +0 pts (normal range)"}
                    </span>
                  </div>
                </div>

                {/* Intubation alert */}
                {gcsTotal <= 8 && (
                  <div style={{ background: "#FFF5F5", border: `1.5px solid ${DANGER_RED}66`, borderRadius: 12, padding: "14px 16px" }}>
                    <div style={{ fontSize: 13, fontWeight: 700, color: DANGER_RED, fontFamily: "system-ui" }}>⚠ Airway Alert</div>
                    <div style={{ fontSize: 12, color: CHARCOAL_SOFT, fontFamily: "system-ui", marginTop: 4 }}>
                      GCS ≤ 8: Patient may be unable to protect airway. Consider intubation.
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ════════════════ ICH TAB ════════════════ */}
        {activeTab === "ich" && (
          <div>
            <SectionHeader
              title="ICH Score Calculator"
              sub="Toggle each predictor. The score and mortality risk update in real-time."
            />
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
              {/* Left: inputs */}
              <div>
                {/* GCS from calculator */}
                <div style={{
                  background: CARD_BG, borderRadius: 14, padding: 20,
                  border: `1.5px solid ${BURNT_ORANGE}44`, marginBottom: 16,
                }}>
                  <div style={{ fontSize: 11, letterSpacing: "0.1em", textTransform: "uppercase", color: SLATE, fontFamily: "system-ui", fontWeight: 700, marginBottom: 8 }}>GCS Score (from calculator)</div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div>
                      <span style={{ fontSize: 32, fontWeight: 900, color: severity.color }}>{gcsTotal}</span>
                      <span style={{ fontSize: 12, color: SLATE, fontFamily: "system-ui", marginLeft: 8 }}>{severity.label}</span>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <div style={{ fontSize: 22, fontWeight: 900, color: BURNT_ORANGE }}>{gcsPoints} pt{gcsPoints !== 1 ? "s" : ""}</div>
                      <div style={{ fontSize: 11, color: SLATE, fontFamily: "system-ui" }}>ICH contribution</div>
                    </div>
                  </div>
                  <button onClick={() => setActiveTab("gcs")} style={{
                    marginTop: 10, fontSize: 12, color: BURNT_ORANGE, background: "none",
                    border: `1px solid ${BURNT_ORANGE}66`, borderRadius: 6, padding: "4px 12px",
                    cursor: "pointer", fontFamily: "system-ui"
                  }}>
                    ← Adjust GCS
                  </button>
                </div>

                {/* Other predictors */}
                <div style={{ background: CARD_BG, borderRadius: 14, padding: 20, border: `1px solid ${BORDER}` }}>
                  <div style={{ fontSize: 11, letterSpacing: "0.1em", textTransform: "uppercase", color: SLATE, fontFamily: "system-ui", fontWeight: 700, marginBottom: 14 }}>Radiological & Clinical Predictors</div>
                  <ToggleRow label="ICH Volume" sub="≥ 30 cm³ on CT = +1 pt" value={volume} onChange={setVolume} />
                  <ToggleRow label="Intraventricular Hemorrhage (IVH)" sub="Blood in ventricular system = +1 pt" value={ivh} onChange={setIvh} />
                  <ToggleRow label="Infratentorial Origin" sub="Hemorrhage in cerebellum or brainstem = +1 pt" value={infra} onChange={setInfra} />
                  <ToggleRow label="Patient Age ≥ 80 years" sub="Advanced age = +1 pt" value={oldAge} onChange={setOldAge} />
                </div>
              </div>

              {/* Right: results */}
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                {/* Mortality gauge */}
                <div style={{
                  background: CARD_BG, borderRadius: 14, padding: 24,
                  border: `2px solid ${mortality.color}55`,
                  boxShadow: `0 4px 24px ${mortality.color}22`,
                  textAlign: "center",
                }}>
                  <div style={{ fontSize: 11, letterSpacing: "0.12em", textTransform: "uppercase", color: SLATE, fontFamily: "system-ui", marginBottom: 4 }}>30-Day Mortality Risk</div>
                  <div style={{ fontSize: 72, fontWeight: 900, color: mortality.color, lineHeight: 1, transition: "color 0.3s" }}>
                    {mortality.pct}%
                  </div>
                  <div style={{
                    display: "inline-block", marginTop: 8,
                    padding: "5px 16px", borderRadius: 30,
                    background: mortality.bg,
                    color: mortality.color,
                    fontSize: 13, fontWeight: 700, fontFamily: "system-ui",
                    border: `1.5px solid ${mortality.color}66`
                  }}>
                    {mortality.label}
                  </div>
                  {/* Progress bar */}
                  <div style={{ marginTop: 20 }}>
                    <div style={{ height: 10, background: BORDER, borderRadius: 5, overflow: "hidden" }}>
                      <div style={{
                        height: "100%",
                        width: `${mortality.pct}%`,
                        background: `linear-gradient(90deg, ${SUCCESS_GREEN}, ${WARN_AMBER}, ${mortality.color})`,
                        borderRadius: 5, transition: "width 0.4s ease",
                      }} />
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", marginTop: 4 }}>
                      <span style={{ fontSize: 10, color: SLATE, fontFamily: "system-ui" }}>0%</span>
                      <span style={{ fontSize: 10, color: SLATE, fontFamily: "system-ui" }}>100%</span>
                    </div>
                  </div>
                </div>

                {/* Score breakdown */}
                <div style={{ background: CARD_BG, borderRadius: 14, padding: 20, border: `1px solid ${BORDER}` }}>
                  <div style={{ fontSize: 11, letterSpacing: "0.1em", textTransform: "uppercase", color: SLATE, fontFamily: "system-ui", fontWeight: 700, marginBottom: 4 }}>Score Breakdown</div>
                  <ScoreRow label={`GCS Score (${gcsTotal})`} pts={gcsPoints} maxPts={2} />
                  <ScoreRow label={`ICH Volume ${volume ? "≥" : "<"} 30 cm³`} pts={volume ? 1 : 0} maxPts={1} />
                  <ScoreRow label={`IVH Present`} pts={ivh ? 1 : 0} maxPts={1} />
                  <ScoreRow label={`Infratentorial Origin`} pts={infra ? 1 : 0} maxPts={1} />
                  <ScoreRow label={`Age ≥ 80 years`} pts={oldAge ? 1 : 0} maxPts={1} />
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: 12, marginTop: 4 }}>
                    <span style={{ fontSize: 14, fontWeight: 700, color: CHARCOAL, fontFamily: "system-ui" }}>Total ICH Score</span>
                    <span style={{ fontSize: 22, fontWeight: 900, color: mortality.color, background: mortality.bg, padding: "4px 16px", borderRadius: 20, border: `2px solid ${mortality.color}55` }}>
                      {ichScore} / 6
                    </span>
                  </div>
                </div>

                {/* Reference table */}
                <div style={{ background: CARD_BG, borderRadius: 14, padding: 20, border: `1px solid ${BORDER}` }}>
                  <div style={{ fontSize: 11, letterSpacing: "0.1em", textTransform: "uppercase", color: SLATE, fontFamily: "system-ui", fontWeight: 700, marginBottom: 12 }}>Mortality Reference Table</div>
                  {MORTALITY.slice(0, 7).map((m, i) => (
                    <div key={i} style={{
                      display: "flex", justifyContent: "space-between", alignItems: "center",
                      padding: "7px 10px", borderRadius: 7, marginBottom: 4,
                      background: ichScore === m.score ? m.bg : "transparent",
                      border: ichScore === m.score ? `1.5px solid ${m.color}66` : "1.5px solid transparent",
                      transition: "all 0.2s",
                    }}>
                      <span style={{ fontFamily: "system-ui", fontSize: 13, color: CHARCOAL }}>
                        Score {m.score}{m.score === 6 ? "" : ""}
                      </span>
                      <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                        <span style={{ fontSize: 12, color: m.color, fontFamily: "system-ui" }}>{m.label}</span>
                        <span style={{
                          fontWeight: 800, fontSize: 13, color: m.color,
                          background: m.bg, padding: "2px 10px",
                          borderRadius: 20, fontFamily: "system-ui",
                          border: `1px solid ${m.color}44`
                        }}>
                          {m.pct}%
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ════════════════ INFO TAB ════════════════ */}
        {activeTab === "info" && (
          <div>
            <SectionHeader
              title="Clinical Utility & Reference"
              sub="Evidence-based guidance for the use of ICH Score in clinical practice."
            />
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
              {/* Clinical utility */}
              <div style={{ background: CARD_BG, borderRadius: 14, padding: 24, border: `1px solid ${BORDER}` }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: CHARCOAL, marginBottom: 16, display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ fontSize: 20 }}>🏥</span> Clinical Applications
                </div>
                {[
                  {
                    icon: "📊",
                    title: "Risk Stratification",
                    body: "Rapidly identifies high-risk patients who require aggressive ICU-level management, early neurosurgical consultation, or palliative care discussions.",
                  },
                  {
                    icon: "🔗",
                    title: "Standardized Communication",
                    body: "Creates a shared language between emergency physicians, neurologists, neurosurgeons, and intensivists—reducing miscommunication in high-stakes transitions of care.",
                  },
                  {
                    icon: "👨‍👩‍👧",
                    title: "Family Counseling",
                    body: "Provides an objective, evidence-based framework to convey realistic prognosis to families, enabling more informed decisions around goals of care.",
                  },
                  {
                    icon: "📈",
                    title: "Research Benchmark",
                    body: "Widely used as an outcome predictor in ICH clinical trials and quality improvement programs across neurology and neurosurgery departments globally.",
                  },
                ].map(item => (
                  <div key={item.title} style={{ marginBottom: 16, paddingLeft: 12, borderLeft: `3px solid ${BURNT_ORANGE}` }}>
                    <div style={{ fontSize: 13, fontWeight: 700, color: CHARCOAL, fontFamily: "system-ui", marginBottom: 4 }}>{item.icon} {item.title}</div>
                    <div style={{ fontSize: 13, color: SLATE, lineHeight: 1.6, fontFamily: "system-ui" }}>{item.body}</div>
                  </div>
                ))}
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                {/* Limitations */}
                <div style={{ background: "#FFFBEB", borderRadius: 14, padding: 20, border: `1.5px solid ${WARN_AMBER}44` }}>
                  <div style={{ fontSize: 14, fontWeight: 700, color: WARN_AMBER, marginBottom: 12, fontFamily: "system-ui" }}>⚠ Clinical Limitations</div>
                  {[
                    "Not a substitute for clinical judgment or full neurological assessment.",
                    "Score does not account for anticoagulation status or coagulopathy reversal.",
                    "Validated primarily in spontaneous (non-traumatic) ICH populations.",
                    "Early withdrawal of care may create self-fulfilling prophecy effect.",
                  ].map((l, i) => (
                    <div key={i} style={{ display: "flex", gap: 8, marginBottom: 8 }}>
                      <span style={{ color: WARN_AMBER, fontWeight: 700, marginTop: 1 }}>•</span>
                      <span style={{ fontSize: 13, color: CHARCOAL_SOFT, fontFamily: "system-ui", lineHeight: 1.5 }}>{l}</span>
                    </div>
                  ))}
                </div>

                {/* References */}
                <div style={{ background: CARD_BG, borderRadius: 14, padding: 20, border: `1px solid ${BORDER}` }}>
                  <div style={{ fontSize: 14, fontWeight: 700, color: CHARCOAL, marginBottom: 14, fontFamily: "system-ui" }}>📚 Primary References</div>
                  {[
                    {
                      label: "ICH Score — Primary Paper",
                      cite: "Hemphill, J.C. et al. (2001). The ICH score: a simple, reliable grading scale for intracerebral hemorrhage.",
                      journal: "Stroke, 32(4), 891–897",
                      doi: "https://doi.org/10.1161/01.str.32.4.891",
                    },
                    {
                      label: "Glasgow Coma Scale — Original Paper",
                      cite: "Teasdale, G., & Jennett, B. (1974). Assessment of coma and impaired consciousness: A practical scale.",
                      journal: "The Lancet, 304(7872), 81–84",
                      doi: "https://doi.org/10.1016/s0140-6736(74)91639-0",
                    },
                    {
                      label: "ICH Score Validation (Asian Population)",
                      cite: "Jamora, R.D. et al. (2003). The ICH Score: Predicting Mortality and Functional Outcome in an Asian Population.",
                      journal: "Stroke, 34(1), 6–7",
                      doi: "https://doi.org/10.1161/01.str.0000047847.18178.d3",
                    },
                  ].map((ref, i) => (
                    <div key={i} style={{ marginBottom: 14, padding: "12px 14px", borderRadius: 8, background: BONE, border: `1px solid ${BORDER}` }}>
                      <div style={{ fontSize: 11, fontWeight: 700, color: BURNT_ORANGE, letterSpacing: "0.05em", textTransform: "uppercase", fontFamily: "system-ui", marginBottom: 4 }}>{ref.label}</div>
                      <div style={{ fontSize: 12, color: CHARCOAL_SOFT, fontFamily: "system-ui", fontStyle: "italic", marginBottom: 4 }}>{ref.cite}</div>
                      <div style={{ fontSize: 12, color: SLATE, fontFamily: "system-ui", marginBottom: 6 }}>{ref.journal}</div>
                      <a href={ref.doi} target="_blank" rel="noreferrer" style={{ fontSize: 11, color: BURNT_ORANGE, fontFamily: "system-ui", wordBreak: "break-all" }}>{ref.doi}</a>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* ── Footer ── */}
      <footer style={{
        background: CHARCOAL, color: "#9CA3AF",
        padding: "20px 24px", textAlign: "center",
        fontFamily: "system-ui, sans-serif", fontSize: 12,
      }}>
        <span style={{ color: BURNT_ORANGE, fontWeight: 700 }}>NeuroSwift.AI</span>
        {" — "}
        For clinical decision support only. Not a substitute for qualified medical judgment.
        {" "}
        <span style={{ color: "#6B7280" }}>© 2025 NeuroSwift.AI</span>
      </footer>
    </div>
  );
}

function SectionHeader({ title, sub }) {
  return (
    <div style={{ marginBottom: 24 }}>
      <h2 style={{ fontSize: 22, fontWeight: 800, color: CHARCOAL, margin: 0, letterSpacing: "-0.01em" }}>{title}</h2>
      {sub && <p style={{ fontSize: 13, color: SLATE, margin: "6px 0 0", fontFamily: "system-ui, sans-serif" }}>{sub}</p>}
    </div>
  );
}
