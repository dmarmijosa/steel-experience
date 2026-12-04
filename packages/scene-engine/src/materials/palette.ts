/**
 * Calibrated sRGB color palette derived from docs/DESIGN_SYSTEM.md.
 */
export const PALETTE = {
  // Brand & Signal Accents
  signalRed: 0xdc2614,
  signalRedHover: 0xb81e0e,
  forgeOrange: 0xf06418,
  portalCobalt: 0x18348c,
  portalCyan: 0x38bdf8,

  // Steel & Metallic Neutrals
  steel950: 0x0c0f1a,
  steel900: 0x121626,
  steel800: 0x1e2438,
  steel600: 0x4a5568,
  steel400: 0x8d99ae,
  steel200: 0xd8e0e8,
  steel100: 0xedf1f5,
  white: 0xffffff,

  // Atmospheric & Architectural Lighting
  skyDay: 0xedf1f5,
  skyDayZenith: 0xd7e3ee,
  skyDuskHorizon: 0xf0bc7a,
  skyDuskZenith: 0x5674b9,
  skyNightHorizon: 0x1b2d7a,
  skyNightZenith: 0x0c1646,
  skyNight: 0x111e5a,

  // Environment & Architectural Accents
  asphalt: 0x3a4252,
  interiorAmber: 0xe6b84c,
  windowWarm: 0xf5d27a,
  windowCream: 0xfff4cc,
  palmTrunk: 0x6b5643,
  palmFrond: 0x2f6b47,
  terraceTile: 0xd5dce4,
  cabSilver: 0x9aa6b5,
  tireRubber: 0x14171f,
  glassDark: 0x1a2639,
} as const;
