// ── Kisan Saathi pitch deck — design tokens ────────────────────────
window.KS = window.KS || {};

KS.TYPE_SCALE = {
  hero:     128,  // huge cover/number
  display:   96,  // section dividers
  title:     64,  // slide titles
  subtitle:  44,  // subtitles, large stats
  body:      34,  // body text
  small:     28,  // captions, labels
  micro:     22,  // axis labels, footnotes (rare)
};

KS.SPACING = {
  paddingTop:    100,
  paddingBottom:  80,
  paddingX:      120,
  titleGap:       52,
  itemGap:        28,
  blockGap:       64,
};

KS.COLORS = {
  // earthy + premium
  bg:        "oklch(0.97 0.012 90)",       // warm cream
  bgDeep:    "oklch(0.93 0.02 95)",        // deeper cream
  ink:       "oklch(0.18 0.015 145)",      // near-black with green hint
  inkSoft:   "oklch(0.36 0.012 145)",      // body grey
  inkMute:   "oklch(0.55 0.01 145)",       // captions

  primary:   "oklch(0.32 0.06 145)",       // deep forest
  primarySoft: "oklch(0.55 0.08 145)",     // mid green
  primaryTint: "oklch(0.92 0.03 145)",     // pale green wash

  accent:    "oklch(0.62 0.13 50)",        // terracotta / soil
  accentSoft:"oklch(0.78 0.09 60)",        // muted clay
  accentTint:"oklch(0.94 0.04 65)",        // wash

  gold:      "oklch(0.72 0.12 85)",        // wheat
  goldTint:  "oklch(0.95 0.04 90)",

  line:      "oklch(0.85 0.015 90)",       // border
  lineSoft:  "oklch(0.91 0.012 90)",
};

KS.FONTS = {
  display: "'Fraunces', 'Times New Roman', serif",
  sans:    "'Inter', system-ui, sans-serif",
  mono:    "'JetBrains Mono', 'Courier New', monospace",
};
