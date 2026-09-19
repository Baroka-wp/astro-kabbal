/**
 * Source kabbalistique unique des Qliphoth (écorces) : data/tikkounData.json
 * (Zohar, Etz Haïm, Tanya). Remplace les listes Golden Dawn / Crowley.
 */
import tikkounData from '../data/tikkounData.json';

const KEYS_BY_ID = {
  1: 'Kether',
  2: 'Hokhma',
  3: 'Binah',
  4: 'Hessed',
  5: 'Guevourah',
  6: 'Tiferet',
  7: 'Netsah',
  8: 'Hod',
  9: 'Yesod',
  10: 'Malkhout',
};

export const tikkounOf = (sephirahId) => tikkounData?.dix_sephiroth_tikkoun?.[KEYS_BY_ID[sephirahId]] || null;

/** Qliphah d'une Sephirah : nom, traduction, mécanisme du blocage, source. */
export const qliphahOf = (sephirahId) => {
  const t = tikkounOf(sephirahId);
  if (!t) return null;
  const q = t.qliphah_associee || {};
  return {
    name: q.nom || '',
    translation: q.traduction || '',
    nature: q.nature_juive || '',
    mechanism: t.mecanisme_du_blocage || '',
    source: q.source || '',
  };
};
