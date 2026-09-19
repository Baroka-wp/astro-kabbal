
import React, { useMemo, useState } from 'react';
import pathsData from '../data/pathsData.json';
import sephirothData from '../data/sephirothData.json';
import rawTikkounData from '../data/tikkounData.json';
import '../components/PathDetail.css';
import '../components/SephirahDetail.css';
import Modal from '../components/Modal';
import { SheetToolbar } from '../components/PathDetail';
import { useAstroSession } from '../lib/AstroSessionContext';
import { buildReading } from '../lib/readingModel';
import { getSephirahRemedyEntries, getRegleGeneraleAngeRemede } from '../lib/angelRemedes';
import { CHOIRS, choirGenies, activatedGenies } from '../lib/shemHaMephorash';
import { aspectOf, planetLabel } from '../lib/astroFormat';
import './TikkounPage.css';

const SPHERE_RADIUS = 28;

const SEPHIROTH_META = [
  { id: 1, key: 'Kether', aliases: ['Kether'], hebrew: 'כֶּתֶר', accent: '#644057' },
  { id: 2, key: 'Chokmah', aliases: ['Hokhma', 'Chokmah'], hebrew: 'חָכְמָה', accent: '#45563f' },
  { id: 3, key: 'Binah', aliases: ['Binah'], hebrew: 'בִּינָה', accent: '#ab7c9a' },
  { id: 4, key: 'Chesed', aliases: ['Hessed', 'Chesed'], hebrew: 'חֶסֶד', accent: '#923c72' },
  { id: 5, key: 'Geburah', aliases: ['Guevourah', 'Geburah'], hebrew: 'גְּבוּרָה', accent: '#943c74' },
  { id: 6, key: 'Tiferet', aliases: ['Tiferet', 'Tiphareth'], hebrew: 'תִּפְאֶרֶת', accent: '#7c2c5f' },
  { id: 7, key: 'Netzach', aliases: ['Netsah', 'Netzach'], hebrew: 'נֶצַח', accent: '#803464' },
  { id: 8, key: 'Hod', aliases: ['Hod'], hebrew: 'הוֹד', accent: '#956082' },
  { id: 9, key: 'Yesod', aliases: ['Yesod'], hebrew: 'יְסוֹד', accent: '#835472' },
  { id: 10, key: 'Malkuth', aliases: ['Malkhout', 'Malkuth'], hebrew: 'מַלְכוּת', accent: '#394734' },
];

const META_BY_ID = Object.fromEntries(SEPHIROTH_META.map((item) => [item.id, item]));

function getSephirahContent(meta) {
  const entries = rawTikkounData?.dix_sephiroth_tikkoun || {};
  for (const alias of meta.aliases) {
    if (entries[alias]) return entries[alias];
  }
  return null;
}

function TreeSVG({ selectedSephirahId, onSelectSephirah, paths = [], tenseIds = new Set() }) {
  const [hoveredSephirah, setHoveredSephirah] = useState(null);
  const [hoveredEdge, setHoveredEdge] = useState(null);

  const sephirothPositions = {
    1: { x: 220, y: 34, name: 'Kether' },
    2: { x: 330, y: 128, name: 'Chokmah' },
    3: { x: 110, y: 128, name: 'Binah' },
    4: { x: 330, y: 260, name: 'Chesed' },
    5: { x: 110, y: 260, name: 'Geburah' },
    6: { x: 220, y: 350, name: 'Tiferet' },
    7: { x: 330, y: 480, name: 'Netzach' },
    8: { x: 110, y: 480, name: 'Hod' },
    9: { x: 220, y: 590, name: 'Yesod' },
    10: { x: 220, y: 705, name: 'Malkuth' },
  };

  const defaultPaths = [
    { id: 11, from: 1, to: 2 }, { id: 12, from: 1, to: 3 }, { id: 13, from: 1, to: 6 },
    { id: 14, from: 2, to: 3 }, { id: 15, from: 2, to: 6 }, { id: 16, from: 2, to: 4 },
    { id: 17, from: 3, to: 6 }, { id: 18, from: 3, to: 5 }, { id: 19, from: 4, to: 5 },
    { id: 20, from: 4, to: 6 }, { id: 21, from: 4, to: 7 }, { id: 22, from: 5, to: 6 },
    { id: 23, from: 5, to: 8 }, { id: 24, from: 6, to: 7 }, { id: 25, from: 6, to: 9 },
    { id: 26, from: 6, to: 8 }, { id: 27, from: 7, to: 8 }, { id: 28, from: 7, to: 9 },
    { id: 29, from: 8, to: 10 }, { id: 30, from: 8, to: 9 }, { id: 31, from: 9, to: 10 },
    { id: 32, from: 7, to: 10 },
  ];

  const activePaths = paths.length
    ? paths.map((p) => ({ id: p.id, from: p.connections?.from_number, to: p.connections?.to_number })).filter((p) => p.from && p.to)
    : defaultPaths;

  return (
    <svg viewBox="0 0 440 750" className="tikkoun-tree-svg">
      {activePaths.map((p) => {
        const from = sephirothPositions[p.from];
        const to = sephirothPositions[p.to];
        if (!from || !to) return null;
        const isHov = hoveredEdge === p.id;
        return (
          <g key={p.id}>
            <line x1={from.x} y1={from.y} x2={to.x} y2={to.y} stroke="transparent" strokeWidth={22} onMouseEnter={() => setHoveredEdge(p.id)} onMouseLeave={() => setHoveredEdge(null)} />
            <line x1={from.x} y1={from.y} x2={to.x} y2={to.y} stroke="#dfcdd8" strokeWidth={isHov ? 5 : 4} strokeLinecap="round" opacity={isHov ? 1 : 0.5} style={{ pointerEvents: 'none' }} />
          </g>
        );
      })}

      {Object.entries(sephirothPositions).map(([num, pos]) => {
        const id = Number(num);
        const meta = META_BY_ID[id];
        const nodeAccent = meta?.accent || '#8b647d';
        const isSelected = selectedSephirahId === id;
        const isHov = hoveredSephirah === id;
        return (
          <g
            key={num}
            style={{ cursor: 'pointer' }}
            onClick={() => onSelectSephirah(id)}
            onMouseEnter={() => setHoveredSephirah(id)}
            onMouseLeave={() => setHoveredSephirah(null)}
          >
            <circle cx={pos.x} cy={pos.y} r={SPHERE_RADIUS + (isSelected || isHov ? 4 : 0)} fill={isSelected ? nodeAccent : '#ffffff'} stroke={isSelected || isHov ? nodeAccent : tenseIds.has(id) ? '#c0679d' : '#e7dae2'} strokeWidth={isSelected || tenseIds.has(id) ? 3 : 2} />
            <text x={pos.x} y={pos.y - 6} textAnchor="middle" className="tikkoun-tree-hebrew" fill={isSelected ? '#ffffff' : nodeAccent}>
              {meta?.hebrew || ''}
            </text>
            <text x={pos.x} y={pos.y + 10} textAnchor="middle" className="tikkoun-tree-name" fill={isSelected ? 'rgba(255, 255, 255,0.82)' : '#8b647d'}>
              {pos.name}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

const ORDER_KEY_TO_ID = {
  malkhout: 10, malkuth: 10, yesod: 9, hod: 8, netsah: 7, netzach: 7, tiferet: 6,
  guevourah: 5, geburah: 5, hessed: 4, chesed: 4, binah: 3, hokhma: 2, chokmah: 2, kether: 1,
};

const ARCHANGEL_BY_ID = Object.fromEntries((sephirothData?.sephiroth || []).map((s) => [s.id, s.angel?.name]));

const RemedyGenie = ({ angel, context }) => (
  <li className="remedy-genie">
    <div className="remedy-genie-head">
      <span className="remedy-genie-name">
        {angel.nom}
        {angel.hebrew ? <span className="choir-hebrew hebrew"> {angel.hebrew}</span> : null}
      </span>
      {context && <span className="remedy-genie-context">{context}</span>}
    </div>
    <p className="remedy-genie-meta">
      {[angel.degres, angel.psaume && `Psaume ${angel.psaume}`, angel.sentier && `Sentier ${angel.sentier}`]
        .filter(Boolean)
        .join(' · ')}
    </p>
    {angel.rituel && <p className="remedy-genie-ritual">{angel.rituel}</p>}
  </li>
);

function TikkounDetail({ id, onClose, chapter, planets }) {
  const meta = META_BY_ID[id];
  const data = meta ? getSephirahContent(meta) : null;
  if (!meta) return null;
  const qliphah = data?.qliphah_associee || {};
  const symptoms = data?.symptomes_du_blocage || [];
  const choir = CHOIRS[id];
  const genies = choirGenies(id);
  const active = activatedGenies(id, planets);
  const personal = (chapter?.aspects || []).filter((a) => a.angel);
  const catalogue = getSephirahRemedyEntries(meta.key).filter(
    (e) => !personal.some((p) => p.angel?.nom === e.ange_remede?.nom)
  );

  return (
    <article className="sheet">
      <SheetToolbar onClose={onClose} />

      <header className="sheet-head">
        <span className="sheet-letter sheet-letter-word hebrew">{meta.hebrew}</span>
        <div>
          <span className="eyebrow">Réparation · Sephirah {meta.id}</span>
          <h2 className="h2">{meta.key}</h2>
          <p className="sheet-route">
            {choir ? `Chœur des ${choir.choir}` : 'Sans chœur propre : reçoit les neuf chœurs'}
            {ARCHANGEL_BY_ID[id] ? ` · Archange ${ARCHANGEL_BY_ID[id]}` : ''}
          </p>
          {chapter?.score !== null && chapter?.score !== undefined && (
            <p className="tikkoun-state">
              <span className={`chip tone-${chapter.level.tone}`}>{chapter.level.label}</span>
            </p>
          )}
        </div>
      </header>

      {data?.essence && <p className="sheet-lead tikkoun-essence">{data.essence}</p>}

      <section className="sheet-section">
        <h3 className="h3">L’écorce à réparer</h3>
        <p className="tikkoun-qliphah">
          Qliphah <strong>{qliphah.nom}</strong>
          {qliphah.traduction ? <span className="muted"> · {qliphah.traduction}</span> : null}
        </p>
        {data?.mecanisme_du_blocage && <p>{data.mecanisme_du_blocage}</p>}
        {symptoms.length > 0 && (
          <ul className="signs-list tikkoun-signs">
            {symptoms.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        )}
      </section>

      {personal.length > 0 && (
        <section className="sheet-section">
          <h3 className="h3">Vos génies réparateurs</h3>
          <p className="sheet-muted">
            Le génie qui régit le degré de chaque aspect en tension sur cette Sephirah dans votre thème.
          </p>
          <ul className="remedy-list">
            {personal.map((a) => (
              <RemedyGenie
                key={a.key}
                angel={a.angel}
                context={`${aspectOf(a.aspect).label} avec ${a.otherLabel}`}
              />
            ))}
          </ul>
        </section>
      )}

      {genies.length > 0 ? (
        <section className="sheet-section">
          <h3 className="h3">Les huit génies du chœur</h3>
          <p className="sheet-muted">
            Réparer {meta.key}, c’est invoquer les génies de son chœur. Ceux marqués d’une planète régissent un
            point de votre thème.
          </p>
          <ol className="choir-grid">
            {genies.map((g) => (
              <li key={g.number} className={active[g.number] ? 'is-active' : ''}>
                <span className="choir-n">{g.number}</span>
                <span className="choir-name">
                  {g.name} <span className="choir-hebrew hebrew">{g.hebrew}</span>
                </span>
                <span className="choir-range">{g.range}</span>
                {active[g.number] && (
                  <span className="choir-planets">{active[g.number].map(planetLabel).join(', ')}</span>
                )}
              </li>
            ))}
          </ol>
        </section>
      ) : (
        <section className="sheet-section">
          <h3 className="h3">Malkuth reçoit</h3>
          <p>
            Malkuth n’a pas de chœur propre : sa réparation passe par les génies réparateurs de ses aspects et par
            l’ancrage, dans le quotidien, du travail fait sur les neuf autres Sephiroth.
          </p>
        </section>
      )}

      {catalogue.length > 0 && (
        <section className="sheet-section">
          <h3 className="h3">Génies réparateurs selon l’aspect</h3>
          <p className="sheet-muted">Correspondances répertoriées pour {meta.key}, quel que soit le thème.</p>
          <ul className="remedy-list">
            {catalogue.map((e, i) => (
              <RemedyGenie
                key={`${e.aspect}-${e.avec}-${i}`}
                angel={e.ange_remede}
                context={`${aspectOf(e.aspect).label} avec ${planetLabel(e.avec)}`}
              />
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}

export default function TikkounPage() {
  const [selectedSephirahId, setSelectedSephirahId] = useState(null);
  const { analysis, hasReading } = useAstroSession();
  const reading = useMemo(() => buildReading(analysis), [analysis]);
  const availablePaths = useMemo(() => (Array.isArray(pathsData?.paths) ? pathsData.paths : []), []);
  const order = rawTikkounData?.processus_tikkoun_global?.ordre_du_travail || [];
  const tenseIds = useMemo(() => new Set((reading?.tense || []).map((c) => c.id)), [reading]);
  const chapterById = useMemo(
    () => Object.fromEntries((reading?.chapters || []).map((c) => [c.id, c])),
    [reading]
  );

  return (
    <div className="tikkoun-page">
      <header className="page-hero">
        <div className="container">
          <span className="eyebrow">Réparation</span>
          <h1 className="display">La réparation par les 72 génies</h1>
          <p className="lead page-hero-lead">
            Chaque Sephirah gouverne un chœur de huit génies du Shem ha-Mephorash, et chaque génie régit cinq degrés du
            zodiaque. Réparer une sphère, c’est invoquer les génies de son chœur et, pour chaque aspect en tension de
            votre thème, le génie qui régit le degré concerné.
          </p>
        </div>
      </header>

      <section className="section explorer-section">
        <div className="container explorer-grid">
          <div className="card explorer-tree tikkoun-tree-card">
            <TreeSVG
              selectedSephirahId={selectedSephirahId}
              onSelectSephirah={setSelectedSephirahId}
              paths={availablePaths}
              tenseIds={tenseIds}
            />
          </div>

          <div className="explorer-index">
            {hasReading && reading?.tense?.length > 0 && (
              <div className="explorer-index-block">
                <h2 className="h3">Votre réparation</h2>
                <p className="tikkoun-principle">
                  Les Sephiroth en tension dans votre thème, avec leurs génies réparateurs.
                </p>
                <ul className="personal-tikkoun">
                  {reading.tense.map((c) => {
                    const names = [...new Set(c.aspects.filter((a) => a.angel).map((a) => a.angel.nom))];
                    return (
                      <li key={c.id}>
                        <button type="button" onClick={() => setSelectedSephirahId(c.id)}>
                          <span className="personal-tikkoun-name">
                            {c.name}
                            <span className={`chip tone-${c.level.tone}`}>{c.level.label}</span>
                          </span>
                          <span className="personal-tikkoun-genies">
                            {names.length > 0
                              ? names.join(' · ')
                              : CHOIRS[c.id]
                                ? `Chœur des ${CHOIRS[c.id].choir}`
                                : 'Ancrage par les neuf chœurs'}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}

            <div className="explorer-index-block">
              <h2 className="h3">De Malkuth vers Kether</h2>
              <p className="tikkoun-principle">
                La réparation remonte l’Arbre : on commence par la sphère la plus concrète.
              </p>
              <ol className="seph-index">
                {order.map((item, idx) => {
                  const [name, ...rest] = item.split(':');
                  const sephId = ORDER_KEY_TO_ID[name.trim().toLowerCase()];
                  const choir = CHOIRS[sephId];
                  return (
                    <li key={item}>
                      <button type="button" onClick={() => sephId && setSelectedSephirahId(sephId)} disabled={!sephId}>
                        <span className="seph-index-n">{idx + 1}</span>
                        <span className="seph-index-name">
                          {name.trim()}
                          <span className="muted"> · {choir ? choir.choir : rest.join(':').trim()}</span>
                        </span>
                        <span className="seph-index-hebrew hebrew">{sephId ? META_BY_ID[sephId]?.hebrew : ''}</span>
                        {tenseIds.has(sephId) ? <span className="seph-index-dot tone-mid" /> : <span />}
                      </button>
                    </li>
                  );
                })}
              </ol>
            </div>

            <p className="tikkoun-warning">{getRegleGeneraleAngeRemede()}</p>
          </div>
        </div>
      </section>

      {selectedSephirahId ? (
        <Modal onClose={() => setSelectedSephirahId(null)} label="Fiche Réparation">
          <TikkounDetail
            id={selectedSephirahId}
            onClose={() => setSelectedSephirahId(null)}
            chapter={chapterById[selectedSephirahId]}
            planets={analysis?.planets || []}
          />
        </Modal>
      ) : null}
    </div>
  );
}
