/**
 * Biorythme des 72 génies — source unique pour la page et le PDF.
 *
 * Convention (une seule) : le rang k du cycle couvre l'arc [(k-1)×5°, k×5°[
 * à partir du degré natal du Soleil. Le cycle compte 72 rangs, répétés sur
 * cinq rondes de 72 jours, soit 360 jours ; les 5 derniers jours de l'année
 * sont hors cycle.
 */
import { ANGELS_72, SIGN_ORDER, SIGNS, SEPHIRAH_NAMES } from './astroFormat';

export const RONDES = ['Feu', 'Eau', 'Air', 'Terre', 'Quintessence'];
export const RONDE_HORS_CYCLE = 'Hors cycle';
export const CYCLE_LENGTH = 72;
export const RONDE_COUNT = RONDES.length;
export const YEAR_LENGTH = 365;

const [KETER, CHOKMAH, BINAH, CHESED, GEBURAH, TIFERET, NETZACH, HOD, YESOD, MALKUTH] = SEPHIRAH_NAMES;

/** Paliers exacts : angle depuis le Soleil natal → aspect et Sephirah. */
const EXACT_BY_ANGLE = [
  { angle: 0, aspect: 'Conjonction', sephirah: KETER },
  { angle: 30, aspect: 'Semi-sextile', sephirah: CHOKMAH },
  { angle: 45, aspect: 'Semi-carré', sephirah: BINAH },
  { angle: 60, aspect: 'Sextile', sephirah: CHESED },
  { angle: 90, aspect: 'Carré', sephirah: GEBURAH },
  { angle: 105, aspect: '105°', sephirah: TIFERET },
  { angle: 120, aspect: 'Trigone', sephirah: NETZACH },
  { angle: 135, aspect: 'Sesqui-carré', sephirah: HOD },
  { angle: 150, aspect: 'Quinconce', sephirah: YESOD },
  { angle: 180, aspect: 'Opposition', sephirah: MALKUTH },
  { angle: 210, aspect: 'Quinconce', sephirah: YESOD },
  { angle: 225, aspect: 'Sesqui-carré', sephirah: HOD },
  { angle: 240, aspect: 'Trigone', sephirah: NETZACH },
  { angle: 255, aspect: '255°', sephirah: TIFERET },
  { angle: 270, aspect: 'Carré', sephirah: GEBURAH },
  { angle: 300, aspect: 'Sextile', sephirah: CHESED },
  { angle: 315, aspect: 'Semi-carré', sephirah: BINAH },
  { angle: 330, aspect: 'Semi-sextile', sephirah: CHOKMAH },
];

/** Rang (1 à 72) → palier exact, quand le rang tombe pile sur un aspect. */
export const EXACT_BY_RANK = Object.fromEntries(
  EXACT_BY_ANGLE.map((item) => [item.angle / 5 + 1, item])
);

export const EXACT_RANKS = Object.keys(EXACT_BY_RANK).map(Number).sort((a, b) => a - b);

/** Aspect en cours entre deux paliers. */
export function aspectPhase(rank) {
  const exact = EXACT_BY_RANK[rank];
  if (exact) return { label: exact.aspect, sephirah: exact.sephirah, exact: true };
  const prev = [...EXACT_RANKS].reverse().find((r) => r < rank) ?? EXACT_RANKS[EXACT_RANKS.length - 1];
  const next = EXACT_RANKS.find((r) => r > rank) ?? EXACT_RANKS[0];
  return {
    label: `Entre ${EXACT_BY_RANK[prev].aspect} et ${EXACT_BY_RANK[next].aspect}`,
    sephirah: '',
    exact: false,
  };
}

const pad2 = (n) => String(n).padStart(2, '0');

/**
 * Les 365 jours à partir d'une date de départ (l'anniversaire du cycle).
 * `natalAbsDegree` : longitude du Soleil natal, qui sert d'origine au degré symbolique.
 */
export function buildBiorythmeRows({ natalAbsDegree = 0, startDate = null } = {}) {
  const base = Math.round(natalAbsDegree);
  return Array.from({ length: YEAR_LENGTH }, (_, i) => {
    const inCycle = i < CYCLE_LENGTH * RONDE_COUNT;
    const rank = (i % CYCLE_LENGTH) + 1;
    const angle = (rank - 1) * 5;
    const symbolic = (base + angle) % 360;
    const signCode = SIGN_ORDER[Math.floor(symbolic / 30)];
    const exact = inCycle ? EXACT_BY_RANK[rank] : null;
    const date = startDate ? new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate() + i) : null;
    return {
      dayIndex: i,
      rank,
      angle,
      inCycle,
      ronde: inCycle ? RONDES[Math.floor(i / CYCLE_LENGTH)] : RONDE_HORS_CYCLE,
      angelNumber: rank,
      angel: ANGELS_72[rank - 1],
      sign: SIGNS[signCode],
      signName: SIGNS[signCode]?.name || '',
      degreeInSign: (symbolic % 30) + 1,
      symbolicDegree: symbolic,
      sephirah: exact?.sephirah || '',
      aspect: exact?.aspect || '',
      date,
      dateLabel: date ? `${pad2(date.getDate())}/${pad2(date.getMonth() + 1)}` : '—',
      dateLongLabel: date
        ? date.toLocaleDateString('fr-FR', { day: '2-digit', month: 'long' })
        : '—',
    };
  });
}

/** Anniversaire du cycle le plus récent avant (ou à) la date de référence. */
export function cycleStartFor(birthDate, referenceDate) {
  if (!birthDate || !referenceDate) return null;
  const month = birthDate.getMonth();
  const day = birthDate.getDate();
  const safeDay = month === 1 ? Math.min(day, 28) : day;
  const thisYear = new Date(referenceDate.getFullYear(), month, safeDay);
  return referenceDate < thisYear ? new Date(referenceDate.getFullYear() - 1, month, safeDay) : thisYear;
}
