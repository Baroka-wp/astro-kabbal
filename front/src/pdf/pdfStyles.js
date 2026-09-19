import { StyleSheet } from '@react-pdf/renderer';

/** Correspond aux familles enregistrées dans ./registerFonts.js */
export const FAMILY_BODY = 'DM Sans';
export const FAMILY_DISPLAY = 'DM Sans';
export const FAMILY_UI = 'DM Sans';
export const FAMILY_SYMBOL = 'Noto Sans Symbols';
export const FAMILY_HEBREW = 'Noto Sans Hebrew';

/** Palette du site : lin, blanc mica, gris chaud, or antique. Aucune couleur saturée. */
export const COLORS = {
  paper: '#ffffff',
  linen: '#fbfafc',
  tint: '#f8f5f9',
  ink: '#2a2530',
  ink2: '#5a5262',
  ink3: '#8d8595',
  rule: '#ece6ef',
  ruleStrong: '#dcd3e1',
  accent: '#9b3d7e',
  accentSoft: '#f8eef5',
  low: '#6e9c8d',
  lowBg: '#eaf3ef',
  mid: '#c0679d',
  midBg: '#f8e9f2',
  high: '#8b2f6f',
  highBg: '#f1dfeb',
  square: '#8b2f6f',
  opposition: '#c0679d',
  quincunx: '#7a6bb0',
};

export const TONE = {
  low: { fg: '#4d7a6b', bg: COLORS.lowBg, dot: COLORS.low },
  mid: { fg: '#9b3d7e', bg: COLORS.midBg, dot: COLORS.mid },
  high: { fg: '#7e2d66', bg: COLORS.highBg, dot: COLORS.high },
};

const M = 58; // marge latérale

export const styles = StyleSheet.create({
  /* ---------- Pages ---------- */
  page: {
    paddingTop: 72,
    paddingBottom: 70,
    paddingHorizontal: M,
    fontFamily: FAMILY_BODY,
    fontSize: 9.5,
    lineHeight: 1.6,
    color: COLORS.ink2,
    backgroundColor: COLORS.paper,
  },
  runningHead: {
    position: 'absolute',
    top: 32,
    left: M,
    right: M,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingBottom: 7,
    borderBottomWidth: 0.5,
    borderBottomColor: COLORS.rule,
    fontFamily: FAMILY_UI,
    fontWeight: 300,
    fontSize: 7,
    letterSpacing: 1.6,
    color: COLORS.ink3,
    textTransform: 'uppercase',
  },
  folio: {
    position: 'absolute',
    bottom: 32,
    left: M,
    right: M,
    textAlign: 'center',
    fontFamily: FAMILY_UI,
    fontWeight: 300,
    fontSize: 8,
    letterSpacing: 1,
    color: COLORS.ink3,
  },

  /* ---------- Couverture ---------- */
  cover: {
    padding: 64,
    backgroundColor: COLORS.linen,
    fontFamily: FAMILY_BODY,
    color: COLORS.ink,
    flexDirection: 'column',
    justifyContent: 'space-between',
  },
  coverBrand: {
    fontFamily: FAMILY_UI,
    fontWeight: 400,
    fontSize: 8.5,
    letterSpacing: 2,
    textTransform: 'uppercase',
    textAlign: 'center',
    color: COLORS.ink2,
  },
  coverCenter: {
    alignItems: 'center',
  },
  coverEyebrow: {
    marginTop: 26,
    fontFamily: FAMILY_UI,
    fontWeight: 400,
    fontSize: 8,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    color: COLORS.accent,
  },
  coverTitle: {
    marginTop: 12,
    fontFamily: FAMILY_DISPLAY,
    fontWeight: 500,
    fontSize: 28,
    lineHeight: 1.2,
    textAlign: 'center',
    color: COLORS.ink,
  },
  coverSubtitle: {
    marginTop: 8,
    fontFamily: FAMILY_DISPLAY,
    fontStyle: 'italic',
    fontWeight: 400,
    fontSize: 16,
    textAlign: 'center',
    color: COLORS.accent,
  },
  coverRule: {
    width: 48,
    height: 0.6,
    marginVertical: 26,
    backgroundColor: COLORS.accent,
  },
  coverFacts: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  coverFact: {
    alignItems: 'center',
    paddingHorizontal: 18,
  },
  coverFactLabel: {
    fontFamily: FAMILY_UI,
    fontWeight: 300,
    fontSize: 7,
    letterSpacing: 1.8,
    textTransform: 'uppercase',
    color: COLORS.ink3,
    marginBottom: 3,
  },
  coverFactValue: {
    fontFamily: FAMILY_DISPLAY,
    fontWeight: 500,
    fontSize: 12,
    color: COLORS.ink,
  },
  coverFoot: {
    textAlign: 'center',
    fontFamily: FAMILY_UI,
    fontWeight: 300,
    fontSize: 8,
    letterSpacing: 1,
    color: COLORS.ink3,
  },

  /* ---------- Titres ---------- */
  part: {
    fontFamily: FAMILY_UI,
    fontWeight: 400,
    fontSize: 7.5,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: COLORS.accent,
    marginBottom: 6,
  },
  h1: {
    fontFamily: FAMILY_DISPLAY,
    fontWeight: 500,
    fontSize: 19,
    lineHeight: 1.25,
    color: COLORS.ink,
    marginBottom: 12,
  },
  h2: {
    fontFamily: FAMILY_DISPLAY,
    fontWeight: 600,
    fontSize: 12,
    lineHeight: 1.3,
    color: COLORS.ink,
    marginTop: 16,
    marginBottom: 6,
  },
  label: {
    fontFamily: FAMILY_UI,
    fontWeight: 400,
    fontSize: 6.8,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: COLORS.ink3,
    marginBottom: 2,
  },
  lead: {
    fontSize: 10.5,
    lineHeight: 1.55,
    color: COLORS.ink2,
    marginBottom: 10,
  },
  p: {
    marginBottom: 6,
  },
  bold: {
    fontWeight: 600,
    color: COLORS.ink,
  },
  italic: {
    fontStyle: 'italic',
  },
  muted: {
    color: COLORS.ink3,
  },
  small: {
    fontFamily: FAMILY_UI,
    fontWeight: 300,
    fontSize: 8,
    color: COLORS.ink3,
    lineHeight: 1.45,
  },
  symbol: {
    fontFamily: FAMILY_SYMBOL,
  },
  hebrew: {
    fontFamily: FAMILY_HEBREW,
  },
  rule: {
    height: 0.5,
    backgroundColor: COLORS.rule,
    marginVertical: 12,
  },

  /* ---------- Blocs ---------- */
  box: {
    backgroundColor: COLORS.tint,
    borderRadius: 6,
    padding: 12,
    marginVertical: 6,
  },
  quote: {
    borderLeftWidth: 0.8,
    borderLeftColor: COLORS.accent,
    paddingLeft: 12,
    marginVertical: 6,
    fontFamily: FAMILY_DISPLAY,
    fontStyle: 'italic',
    fontWeight: 400,
    fontSize: 10.5,
    lineHeight: 1.55,
    color: COLORS.ink,
  },
  bulletRow: {
    flexDirection: 'row',
    marginBottom: 3,
  },
  bulletMark: {
    width: 12,
    color: COLORS.accent,
  },
  bulletText: {
    flex: 1,
  },
  chip: {
    alignSelf: 'flex-start',
    paddingVertical: 1.5,
    paddingHorizontal: 8,
    borderRadius: 8,
    fontFamily: FAMILY_UI,
    fontWeight: 400,
    fontSize: 7.5,
    letterSpacing: 0.5,
  },

  /* ---------- Tableaux ---------- */
  table: {
    marginTop: 6,
    marginBottom: 8,
  },
  tr: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 0.5,
    borderBottomColor: COLORS.rule,
    paddingVertical: 5,
  },
  th: {
    fontFamily: FAMILY_UI,
    fontWeight: 400,
    fontSize: 6.8,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: COLORS.ink3,
  },
  thRow: {
    flexDirection: 'row',
    borderBottomWidth: 0.8,
    borderBottomColor: COLORS.ruleStrong,
    paddingBottom: 5,
  },
  td: {
    fontSize: 9,
    color: COLORS.ink,
    paddingRight: 6,
  },

  /* ---------- Figures ---------- */
  figure: {
    alignItems: 'center',
    marginTop: 8,
  },
  caption: {
    marginTop: 8,
    fontFamily: FAMILY_UI,
    fontWeight: 300,
    fontSize: 7.5,
    color: COLORS.ink3,
    textAlign: 'center',
  },

  /* ---------- Sommaire ---------- */
  tocRow: {
    flexDirection: 'row',
    paddingVertical: 11,
    borderBottomWidth: 0.5,
    borderBottomColor: COLORS.rule,
    textDecoration: 'none',
  },
  tocNum: {
    width: 34,
    fontFamily: FAMILY_UI,
    fontWeight: 300,
    fontSize: 9,
    color: COLORS.accent,
    paddingTop: 3,
  },
  tocTitle: {
    fontFamily: FAMILY_DISPLAY,
    fontWeight: 600,
    fontSize: 11.5,
    color: COLORS.ink,
  },
  tocDesc: {
    fontSize: 8.5,
    color: COLORS.ink3,
  },
});
