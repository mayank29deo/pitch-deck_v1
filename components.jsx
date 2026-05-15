/* global React, ReactDOM */
const { useState, useEffect, useRef, useMemo } = React;

// ── helpers ────────────────────────────────────────────────────
const fmt = (n, d = 0) => {
  if (n >= 1e7) return (n / 1e7).toFixed(d) + " Cr";
  if (n >= 1e5) return (n / 1e5).toFixed(d) + " L";
  if (n >= 1e3) return (n / 1e3).toFixed(d) + "k";
  return n.toFixed(d);
};
const inr = (n) => "₹" + Math.round(n).toLocaleString("en-IN");

// Use slide activation as trigger for animations — listens to deck-stage's slidechange event
function useOnSlideActive(ref, cb) {
  useEffect(() => {
    if (!ref.current) return;
    const slide = ref.current.closest("section");
    if (!slide) return;
    const stage = slide.parentElement;
    const fire = () => {
      const active = stage.querySelector('section[data-active="true"]') || stage.children[0];
      // Try several signals for "is this slide currently shown":
      const visible = slide.style.visibility !== "hidden" && slide.style.opacity !== "0";
      if (visible) cb();
    };
    // Initial fire on mount (after layout)
    const initTimer = setTimeout(fire, 50);
    // Listen for slide changes
    const onChange = (e) => {
      if (e.detail && e.detail.slide === slide) cb();
    };
    stage.addEventListener("slidechange", onChange);
    return () => {
      clearTimeout(initTimer);
      stage.removeEventListener("slidechange", onChange);
    };
  }, []);
}

// ── CountUp number ─────────────────────────────────────────────
function CountUp({ to, prefix = "", suffix = "", decimals = 0, duration = 1400 }) {
  const ref = useRef(null);
  const [val, setVal] = useState(0);
  useOnSlideActive(ref, () => {
    let raf;
    const start = performance.now();
    const step = (t) => {
      const p = Math.min(1, (t - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setVal(eased * to);
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  });
  return (
    <span ref={ref} className="countup">
      {prefix}
      {decimals === 0 ? Math.round(val).toLocaleString("en-IN") : val.toFixed(decimals)}
      {suffix}
    </span>
  );
}

// ── Animated bar (no slider) ───────────────────────────────────
function StatBar({ label, sub, value, max, format = (v) => v, color = "primary", delay = 0 }) {
  const pct = (value / max) * 100;
  return (
    <div style={{ marginBottom: 36 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 12 }}>
        <div>
          <div style={{ fontFamily: "var(--f-display)", fontSize: 36, fontWeight: 500, color: "var(--ink)" }}>{label}</div>
          {sub && <div style={{ fontSize: 22, color: "var(--ink-mute)", fontFamily: "var(--f-mono)", letterSpacing: "0.05em" }}>{sub}</div>}
        </div>
        <div style={{ fontFamily: "var(--f-display)", fontSize: 44, fontWeight: 500, color: "var(--accent)" }}>{format(value)}</div>
      </div>
      <div className="bar-track" style={{ height: 18 }}>
        <div className={`bar-fill ${color}`} style={{ "--target": `${pct}%`, transitionDelay: `${delay}ms` }} />
      </div>
    </div>
  );
}

// ── Live mandi price ticker (slide 7) ─────────────────────────
const MANDI_DATA = [
  { crop: "Wheat",     hi: "गेहूं",     bn: "গম",        mkt: "Karnal",    state: "Haryana",    price: 2342, change: +1.6 },
  { crop: "Mustard",   hi: "सरसों",    bn: "সরিষা",       mkt: "Jaipur",    state: "Rajasthan",  price: 5410, change: +0.8 },
  { crop: "Soybean",   hi: "सोयाबीन", bn: "সয়াবিন",      mkt: "Indore",    state: "Madhya P.",  price: 4895, change: -0.4 },
  { crop: "Cotton",    hi: "कपास",     bn: "তুলা",        mkt: "Rajkot",    state: "Gujarat",    price: 6650, change: +2.1 },
  { crop: "Tur",       hi: "अरहर",     bn: "অড়হর",       mkt: "Latur",     state: "Maharashtra",price: 6920, change: +0.6 },
  { crop: "Onion",     hi: "प्याज",    bn: "পেঁয়াজ",      mkt: "Lasalgaon", state: "Maharashtra",price: 1854, change: -3.2 },
  { crop: "Turmeric",  hi: "हल्दी",    bn: "হলুদ",        mkt: "Erode",     state: "Tamil Nadu", price: 12480, change: +1.1 },
  { crop: "Paddy",     hi: "धान",      bn: "ধান",         mkt: "Burdwan",   state: "West Bengal",price: 2210, change: +0.3 },
];

function MandiTicker() {
  const [idx, setIdx] = useState(0);
  const [lang, setLang] = useState("en"); // en, hi, bn
  useEffect(() => {
    const t = setInterval(() => setIdx((i) => (i + 1) % MANDI_DATA.length), 1800);
    return () => clearInterval(t);
  }, []);
  const langs = [
    { id: "en", label: "English" },
    { id: "hi", label: "हिन्दी" },
    { id: "bn", label: "বাংলা" },
  ];
  return (
    <div style={{ background: "var(--bg)", border: "1px solid var(--line)", borderRadius: 8, overflow: "hidden", width: "100%" }}>
      {/* header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "20px 28px", borderBottom: "1px solid var(--line)", background: "var(--bg-deep)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <span style={{ width: 12, height: 12, borderRadius: "50%", background: "var(--accent)", animation: "pulse 1.5s infinite" }} />
          <span className="label" style={{ color: "var(--ink)" }}>LIVE · {new Date().toLocaleDateString("en-IN")}</span>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          {langs.map((l) => (
            <button key={l.id} onClick={() => setLang(l.id)}
              style={{
                padding: "6px 14px", border: "1px solid var(--line)", borderRadius: 4,
                fontFamily: "var(--f-mono)", fontSize: 18, cursor: "pointer",
                background: lang === l.id ? "var(--ink)" : "transparent",
                color: lang === l.id ? "var(--bg)" : "var(--ink-soft)",
              }}>{l.label}</button>
          ))}
        </div>
      </div>
      {/* rows */}
      <div>
        {MANDI_DATA.map((row, i) => {
          const active = i === idx;
          return (
            <div key={row.crop}
              style={{
                display: "grid",
                gridTemplateColumns: "1.4fr 1.6fr 1fr 0.7fr",
                gap: 24,
                padding: "22px 28px",
                borderBottom: i < MANDI_DATA.length - 1 ? "1px solid var(--line-soft)" : "none",
                alignItems: "center",
                background: active ? "var(--accent-tint)" : "transparent",
                transition: "background 0.5s ease",
              }}>
              <div style={{ fontFamily: "var(--f-display)", fontSize: 30, fontWeight: 500 }}>
                {lang === "hi" ? row.hi : lang === "bn" ? row.bn : row.crop}
              </div>
              <div style={{ fontSize: 24, color: "var(--ink-soft)" }}>
                {row.mkt}, {row.state}
              </div>
              <div style={{ fontFamily: "var(--f-mono)", fontSize: 26, fontWeight: 500, textAlign: "right" }}>
                ₹{row.price.toLocaleString("en-IN")}<span style={{ color: "var(--ink-mute)", fontSize: 18 }}>/qtl</span>
              </div>
              <div style={{ fontFamily: "var(--f-mono)", fontSize: 22, fontWeight: 500, textAlign: "right",
                color: row.change >= 0 ? "var(--primary)" : "var(--accent)" }}>
                {row.change >= 0 ? "▲" : "▼"} {Math.abs(row.change)}%
              </div>
            </div>
          );
        })}
      </div>
      <style>{`@keyframes pulse { 0%,100% {opacity:1} 50% {opacity:0.4} }`}</style>
    </div>
  );
}

// ── Soil → Crop interactive demo (slide 10) ────────────────────
const CROPS = [
  { id: "rice",    name: "Rice",     hi: "धान",       ideal: { N: 90, P: 42, K: 43, ph: 6.0, rain: 220 } },
  { id: "wheat",   name: "Wheat",    hi: "गेहूं",     ideal: { N: 50, P: 53, K: 39, ph: 6.5, rain:  90 } },
  { id: "maize",   name: "Maize",    hi: "मक्का",    ideal: { N: 79, P: 48, K: 19, ph: 6.4, rain: 100 } },
  { id: "cotton",  name: "Cotton",   hi: "कपास",     ideal: { N: 117, P: 46, K: 19, ph: 6.8, rain:  80 } },
  { id: "soy",     name: "Soybean",  hi: "सोयाबीन", ideal: { N: 30, P: 65, K: 35, ph: 6.5, rain: 150 } },
  { id: "mustard", name: "Mustard",  hi: "सरसों",    ideal: { N: 60, P: 35, K: 30, ph: 6.5, rain:  60 } },
];

function SoilToCropDemo() {
  const [soil, setSoil] = useState({ N: 75, P: 50, K: 40, ph: 6.4, rain: 110 });
  const [scanning, setScanning] = useState(false);

  const ranked = useMemo(() => {
    const score = (c) => {
      const d = (a, b, w) => Math.abs(a - b) / w;
      const total = d(soil.N, c.ideal.N, 100) + d(soil.P, c.ideal.P, 80) + d(soil.K, c.ideal.K, 60)
                  + d(soil.ph, c.ideal.ph, 3) * 2 + d(soil.rain, c.ideal.rain, 250);
      return Math.max(0, Math.min(100, Math.round(100 - total * 16)));
    };
    return CROPS.map((c) => ({ ...c, score: score(c) })).sort((a, b) => b.score - a.score);
  }, [soil]);

  const triggerScan = () => {
    setScanning(true);
    // randomize soil to simulate sensor reading
    setTimeout(() => {
      setSoil({
        N: 40 + Math.floor(Math.random() * 80),
        P: 25 + Math.floor(Math.random() * 60),
        K: 15 + Math.floor(Math.random() * 50),
        ph: +(5.8 + Math.random() * 1.6).toFixed(1),
        rain: 60 + Math.floor(Math.random() * 200),
      });
      setScanning(false);
    }, 1200);
  };

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1.2fr", gap: 56, alignItems: "start", width: "100%" }}>
      {/* Device + readings */}
      <div className="card" style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span className="label">Soil Saathi · NPK Probe</span>
          <span className="tag green">{scanning ? "READING…" : "READY"}</span>
        </div>

        {/* device illustration */}
        <div style={{
          height: 180, position: "relative", flexShrink: 0,
          background: "linear-gradient(180deg, var(--bg-deep) 0%, var(--bg-deep) 60%, oklch(0.78 0.08 70) 60%, oklch(0.62 0.1 50) 100%)",
          borderRadius: 8, overflow: "hidden", border: "1px solid var(--line)"
        }}>
          {/* probe body */}
          <div style={{
            position: "absolute", left: "50%", top: 30, transform: "translateX(-50%)",
            width: 90, height: 90, background: "var(--ink)", borderRadius: 8,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontFamily: "var(--f-display)", color: "var(--bg)", fontSize: 24, fontStyle: "italic"
          }}>KS</div>
          {/* probe needle */}
          <div style={{
            position: "absolute", left: "50%", top: 110, transform: "translateX(-50%)",
            width: 6, height: 110, background: "linear-gradient(180deg, var(--ink) 0%, var(--ink) 40%, var(--accent) 100%)"
          }} />
          {/* scan pulse */}
          {scanning && (
            <div style={{
              position: "absolute", left: "50%", bottom: 0, transform: "translateX(-50%)",
              width: 200, height: 100, borderRadius: "50% 50% 0 0",
              background: "radial-gradient(ellipse at center bottom, oklch(0.62 0.13 50 / 0.5), transparent 70%)",
              animation: "scanPulse 1s ease-out infinite"
            }} />
          )}
        </div>

        {/* readings grid */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 14 }}>
          {[
            { k: "N", v: soil.N, u: "kg/ha" },
            { k: "P", v: soil.P, u: "kg/ha" },
            { k: "K", v: soil.K, u: "kg/ha" },
            { k: "pH", v: soil.ph, u: "" },
            { k: "Rain", v: soil.rain, u: "mm" },
          ].map(({ k, v, u }) => (
            <div key={k} style={{ textAlign: "center", padding: "14px 6px", background: "var(--bg-deep)", borderRadius: 4 }}>
              <div style={{ fontFamily: "var(--f-mono)", fontSize: 18, color: "var(--ink-mute)", letterSpacing: "0.1em" }}>{k}</div>
              <div style={{ fontFamily: "var(--f-display)", fontSize: 32, fontWeight: 500, color: "var(--primary)" }}>{v}</div>
              <div style={{ fontFamily: "var(--f-mono)", fontSize: 14, color: "var(--ink-mute)" }}>{u}</div>
            </div>
          ))}
        </div>

        <button className="btn accent" onClick={triggerScan} disabled={scanning} style={{ width: "100%", justifyContent: "center" }}>
          {scanning ? "Reading soil…" : "Probe new sample →"}
        </button>
      </div>

      {/* Recommendations */}
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 4 }}>
          <span className="label">ML Recommendation · Top 4 crops</span>
          <span style={{ fontFamily: "var(--f-mono)", fontSize: 20, color: "var(--ink-mute)" }}>updated {scanning ? "…" : "now"}</span>
        </div>
        {ranked.slice(0, 4).map((c, i) => (
          <div key={c.id} style={{
            display: "grid", gridTemplateColumns: "auto 1fr auto", gap: 24,
            alignItems: "center", padding: "20px 28px", minHeight: 88,
            background: i === 0 ? "var(--primary)" : "var(--bg)",
            color: i === 0 ? "var(--bg)" : "var(--ink)",
            border: "1px solid " + (i === 0 ? "var(--primary)" : "var(--line)"),
            borderRadius: 6,
            transition: "all 0.4s ease"
          }}>
            <div style={{ fontFamily: "var(--f-mono)", fontSize: 22, opacity: 0.7, width: 30 }}>0{i + 1}</div>
            <div>
              <div style={{ fontFamily: "var(--f-display)", fontSize: 36, fontWeight: 500, lineHeight: 1 }}>{c.name}</div>
              <div style={{ fontSize: 20, opacity: 0.7, marginTop: 4 }}>{c.hi}</div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontFamily: "var(--f-display)", fontSize: 44, fontWeight: 500, lineHeight: 1 }}>{c.score}<span style={{ fontSize: 22, opacity: 0.6 }}>%</span></div>
              <div style={{ fontFamily: "var(--f-mono)", fontSize: 16, opacity: 0.7, letterSpacing: "0.08em" }}>MATCH</div>
            </div>
          </div>
        ))}
      </div>
      <style>{`@keyframes scanPulse { 0% { opacity: 0; transform: translateX(-50%) scale(0.6); } 100% { opacity: 1; transform: translateX(-50%) scale(1.4); } }`}</style>
    </div>
  );
}

// ── Unit economics calculator (slide 17) ───────────────────────
function UnitEconCalc() {
  const [users, setUsers] = useState(50000);
  const [arpu, setArpu] = useState(420);   // ₹/year combined
  const [devicePct, setDevicePct] = useState(15); // % of users buying device
  const [deviceMargin, setDeviceMargin] = useState(2200);
  const [apiRev, setApiRev] = useState(35); // lakh/yr in api licensing
  const [loanRev, setLoanRev] = useState(180); // ₹/active user/yr commission

  const subRev = users * arpu;
  const dRev = users * (devicePct / 100) * deviceMargin;
  const lRev = users * loanRev;
  const aRev = apiRev * 1e5;
  const total = subRev + dRev + lRev + aRev;

  const Slider = ({ label, value, set, min, max, step, format }) => (
    <div style={{ marginBottom: 14 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 6 }}>
        <span className="label" style={{ color: "var(--ink-soft)", fontSize: 18 }}>{label}</span>
        <span style={{ fontFamily: "var(--f-display)", fontSize: 24, fontWeight: 500, color: "var(--accent)" }}>{format(value)}</span>
      </div>
      <input type="range" className="ks-range" min={min} max={max} step={step} value={value} onChange={(e) => set(+e.target.value)} />
    </div>
  );

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1.1fr", gap: 48, alignItems: "start", height: "100%" }}>
      <div className="card" style={{ padding: 28 }}>
        <div className="label" style={{ marginBottom: 16 }}>Drag to model · 12-month projection</div>
        <Slider label="Active users" value={users} set={setUsers} min={5000} max={500000} step={5000} format={(v) => fmt(v, 1)} />
        <Slider label="Avg subscription / user / yr" value={arpu} set={setArpu} min={0} max={1200} step={20} format={inr} />
        <Slider label="% buying soil device" value={devicePct} set={setDevicePct} min={0} max={40} step={1} format={(v) => v + "%"} />
        <Slider label="Device margin" value={deviceMargin} set={setDeviceMargin} min={500} max={4000} step={100} format={inr} />
        <Slider label="Loan commission / user / yr" value={loanRev} set={setLoanRev} min={0} max={600} step={10} format={inr} />
        <Slider label="API licensing (₹ lakh / yr)" value={apiRev} set={setApiRev} min={0} max={300} step={5} format={(v) => "₹" + v + "L"} />
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        <div>
          <div className="label" style={{ marginBottom: 10 }}>Annualised revenue</div>
          <div style={{ fontFamily: "var(--f-display)", fontSize: 110, fontWeight: 500, letterSpacing: "-0.04em", color: "var(--primary)", lineHeight: 1 }}>
            ₹{(total / 1e7).toFixed(2)}<span style={{ fontSize: 44, color: "var(--ink-mute)", fontStyle: "italic", fontWeight: 400 }}> Cr</span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {[
            { label: "Subscriptions", v: subRev, c: "var(--primary)" },
            { label: "Soil Saathi devices", v: dRev, c: "var(--accent)" },
            { label: "NBFC loan commissions", v: lRev, c: "var(--gold)" },
            { label: "API / data licensing", v: aRev, c: "var(--primary-soft)" },
          ].map((r) => {
            const pct = total ? (r.v / total) * 100 : 0;
            return (
              <div key={r.label}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                  <span style={{ fontSize: 20, color: "var(--ink-soft)" }}>{r.label}</span>
                  <span style={{ fontFamily: "var(--f-mono)", fontSize: 20, color: "var(--ink)" }}>{inr(r.v)} <span style={{ color: "var(--ink-mute)", fontSize: 16 }}>· {pct.toFixed(0)}%</span></span>
                </div>
                <div className="bar-track" style={{ height: 8 }}>
                  <div style={{ height: "100%", background: r.c, width: pct + "%", transition: "width 0.4s ease" }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ── Valuation defense / market sizing bars (slide 22) ──────────
function ValuationDefense() {
  const ref = useRef(null);
  const [show, setShow] = useState(false);
  useOnSlideActive(ref, () => setShow(true));

  const inputs = [
    { label: "1. India agritech market by 2025", value: "$24B", sub: "EY-NASSCOM, 2024", weight: "TAM anchor" },
    { label: "2. Indian agritech median seed valuation", value: "₹4–8 Cr pre-money", sub: "Inc42 + Tracxn, 2024", weight: "Comp set" },
    { label: "3. BIT Mesra TBI peer rounds (FY24)", value: "₹50–80 L pre-money", sub: "Public registry", weight: "Local benchmark" },
    { label: "4. Built product · 11 screens · 3 languages", value: "Live + deployed", sub: "kisansaathi.net", weight: "De-risk" },
    { label: "5. Hardware IP · Soil Saathi prototype", value: "₹6–7k BOM target", sub: "In-house design", weight: "Defensibility" },
  ];

  return (
    <div ref={ref} style={{ display: "grid", gridTemplateColumns: "1.1fr 1fr", gap: 80, alignItems: "stretch" }}>
      <div>
        <div className="label" style={{ marginBottom: 28 }}>Valuation building blocks</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          {inputs.map((b, i) => (
            <div key={i} style={{
              padding: "20px 24px", background: "var(--bg)",
              border: "1px solid var(--line)", borderRadius: 4,
              opacity: show ? 1 : 0, transform: show ? "translateX(0)" : "translateX(-12px)",
              transition: `all 0.5s ease ${i * 0.1}s`,
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 6 }}>
                <span style={{ fontSize: 26, color: "var(--ink)", fontFamily: "var(--f-display)", fontWeight: 500 }}>{b.label}</span>
                <span className="tag" style={{ fontSize: 16 }}>{b.weight}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                <span style={{ fontSize: 20, color: "var(--ink-mute)" }}>{b.sub}</span>
                <span style={{ fontFamily: "var(--f-mono)", fontSize: 24, color: "var(--accent)", fontWeight: 500 }}>{b.value}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", gap: 36 }}>
        <div>
          <div className="label" style={{ marginBottom: 14 }}>Implied pre-money</div>
          <div style={{ fontFamily: "var(--f-display)", fontSize: 130, fontWeight: 500, color: "var(--primary)", lineHeight: 1, letterSpacing: "-0.04em", marginTop: 8 }}>
            ₹74<span style={{ fontSize: 50, color: "var(--ink-mute)", fontStyle: "italic", fontWeight: 400 }}> L</span>
          </div>
          <div style={{ fontSize: 24, color: "var(--ink-soft)", marginTop: 24, fontFamily: "var(--f-display)", fontStyle: "italic" }}>
            Mid-band of comps · discounted for stage
          </div>
        </div>

        <div className="card" style={{ background: "var(--primary)", color: "var(--bg)", borderColor: "var(--primary)" }}>
          <div style={{ fontFamily: "var(--f-mono)", fontSize: 20, letterSpacing: "0.12em", opacity: 0.8, marginBottom: 14 }}>THE ASK</div>
          <div style={{ fontFamily: "var(--f-display)", fontSize: 56, fontWeight: 500, lineHeight: 1.1 }}>
            ₹6 L for 7.5%
          </div>
          <div style={{ fontSize: 24, opacity: 0.85, marginTop: 14, lineHeight: 1.4 }}>
            Post-money ₹80 L · open to partial conversion via SAFE; structure negotiable.
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Market sizing waterfall ──────────────────────────────────
function MarketWaterfall() {
  const layers = [
    { label: "TAM · India agriculture economy", value: "₹50 Lakh Cr", note: "20% of GDP, 2024", w: 100, color: "var(--primary-tint)" },
    { label: "SAM · Indian agritech market by 2025", value: "$24 B (~₹2 L Cr)", note: "EY × NASSCOM", w: 75, color: "var(--gold-tint)" },
    { label: "Serviceable now · smartphone-using farmers", value: "₹68,000 Cr", note: "70 M households × ₹10k spend", w: 50, color: "var(--accent-tint)" },
    { label: "5-year obtainable · 1% capture", value: "₹680 Cr ARR", note: "Comparable to DeHaat, AgroStar", w: 28, color: "var(--accent)" },
  ];
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 28, width: "100%" }}>
      {layers.map((l, i) => (
        <div key={i} style={{ display: "flex", alignItems: "stretch", gap: 32 }}>
          <div style={{ width: 220, paddingTop: 8 }}>
            <div className="label">{["TAM", "SAM", "SOM", "TARGET"][i]}</div>
          </div>
          <div style={{
            flex: 1,
            background: l.color,
            color: i === 3 ? "var(--bg)" : "var(--ink)",
            borderRadius: 4,
            padding: "28px 36px",
            width: l.w + "%",
            transition: `width 1s ease ${i * 0.15}s`,
            display: "flex", justifyContent: "space-between", alignItems: "baseline",
            boxShadow: i === 3 ? "0 8px 24px rgba(0,0,0,0.12)" : "none",
          }}>
            <div>
              <div style={{ fontFamily: "var(--f-display)", fontSize: 32, fontWeight: 500, lineHeight: 1.1 }}>{l.label}</div>
              <div style={{ fontSize: 20, marginTop: 6, opacity: i === 3 ? 0.85 : 0.65 }}>{l.note}</div>
            </div>
            <div style={{ fontFamily: "var(--f-display)", fontSize: 44, fontWeight: 500, whiteSpace: "nowrap" }}>{l.value}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

// expose
Object.assign(window, { CountUp, StatBar, MandiTicker, SoilToCropDemo, UnitEconCalc, ValuationDefense, MarketWaterfall, fmt, inr });
