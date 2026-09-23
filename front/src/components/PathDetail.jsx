import React, { useState } from 'react';
import './PathDetail.css';
import { pickDirectionalOnce, stripCitations } from '../lib/readingModel';
import { CHOIRS, geniesOfSign } from '../lib/shemHaMephorash';
import { qliphahOf } from '../lib/tikkoun';
import sephirothData from '../data/sephirothData.json';

const printSheet = () => {
  document.body.classList.add('print-path-detail');
  window.print();
  window.setTimeout(() => document.body.classList.remove('print-path-detail'), 200);
};

export const SheetToolbar = ({ onClose }) => (
  <div className="sheet-toolbar path-detail-print-hide">
    <button type="button" className="btn btn-quiet" onClick={printSheet}>
      Imprimer la fiche
    </button>
    <button type="button" className="modal-close sheet-close" onClick={onClose} aria-label="Fermer la fiche">
      ×
    </button>
  </div>
);

const Fact = ({ label, value }) =>
  value ? (
    <div className="sheet-fact">
      <dt className="ui-label">{label}</dt>
      <dd>{value}</dd>
    </div>
  ) : null;

const DIRECTIONS = {
  descending: { label: 'Aller', sub: 'Descente, émanation' },
  ascending: { label: 'Retour', sub: 'Montée, retour à la source' },
};

const SEPHIRAH_BY_ID = Object.fromEntries((sephirothData?.sephiroth || []).map((s) => [s.id, s]));

/** Le chœur angélique d'une extrémité du sentier (Malkuth n'en a pas). */
const choirLabel = (id) => {
  const c = CHOIRS[id];
  return c ? `${c.choir} (génies ${c.first}–${c.first + 7})` : 'reçoit les neuf chœurs';
};

/**
 * Fiche d'un des 22 sentiers.
 * Anges : génies du Shem ha-Mephorash (signe du sentier selon le Sefer Yetzirah, et chœurs des deux Sephiroth reliées).
 * Ombre : Qliphoth des deux Sephiroth reliées, selon la source kabbalistique de la Réparation.
 */
const PathDetail = ({ path, onBack, selectedDirection = 'descending' }) => {
  const [direction, setDirection] = useState(selectedDirection === 'ascending' ? 'ascending' : 'descending');
  if (!path) return null;

  const from = path.connections?.from;
  const to = path.connections?.to;
  const fromId = path.connections?.from_number;
  const toId = path.connections?.to_number;
  const [start, end] = direction === 'descending' ? [from, to] : [to, from];
  const pick = (value) => {
    if (!value) return '';
    if (typeof value === 'string') return stripCitations(value);
    return stripCitations(value[direction] || pickDirectionalOnce(value).main);
  };
  const dirData = path.directions?.[direction] || {};
  const astro = [path.astrology?.sign, path.astrology?.planet, path.astrology?.element].filter(Boolean).join(' · ');
  const signGenies = path.astrology?.sign ? geniesOfSign(path.astrology.sign) : [];
  const shadows = [fromId, toId].map((id) => ({ id, q: qliphahOf(id), name: SEPHIRAH_BY_ID[id]?.name })).filter((x) => x.q);
  const pw = path.pathworking || {};

  return (
    <article className="sheet">
      <SheetToolbar onClose={onBack} />

      <header className="sheet-head">
        <span className="sheet-letter hebrew">{path.letter?.hebrew}</span>
        <div>
          <span className="eyebrow">
            Sentier {path.id} · {path.letter?.type}
          </span>
          <h2 className="h2">
            {path.letter?.transliteration} <span className="sheet-head-meaning">· {path.letter?.meaning}</span>
          </h2>
          <p className="sheet-route">
            {from} — {to}
          </p>
        </div>
      </header>

      <dl className="sheet-facts">
        <Fact label="Valeur" value={path.letter?.value} />
        <Fact label="Sefer Yetzirah" value={astro} />
        <Fact label="Pilier" value={path.pillar} />
      </dl>

      <section className="sheet-section">
        <p className="sheet-kicker">{path.kabbalistic_title}</p>
        {path.sefer_yetzirah_description && (
          <blockquote className="sheet-quote">{stripCitations(path.sefer_yetzirah_description)}</blockquote>
        )}
        {path.keywords?.length > 0 && (
          <div className="sheet-keywords">
            {path.keywords.map((k) => (
              <span key={k} className="chip plain">
                {k}
              </span>
            ))}
          </div>
        )}
      </section>

      <section className="sheet-section">
        <h3 className="h3">Les génies du sentier</h3>
        {signGenies.length > 0 ? (
          <>
            <p className="sheet-muted">
              Selon le Sefer Yetzirah, la lettre {path.letter?.transliteration} gouverne le signe {path.astrology.sign}.
              Ses 30° sont régis par six génies du Shem ha-Mephorash.
            </p>
            <ol className="choir-grid">
              {signGenies.map((g) => (
                <li key={g.number}>
                  <span className="choir-n">{g.number}</span>
                  <span className="choir-name">
                    {g.name} <span className="choir-hebrew hebrew">{g.hebrew}</span>
                  </span>
                  <span className="choir-range">{g.range}</span>
                </li>
              ))}
            </ol>
          </>
        ) : (
          <p className="sheet-muted">
            {path.letter?.type === 'Lettre Mère' ? 'Lettre mère' : 'Lettre double'} : elle ne porte pas de signe, donc
            pas de génies propres. Son travail angélique passe par les chœurs des deux Sephiroth qu’elle relie.
          </p>
        )}
        <dl className="sheet-steps path-choirs">
          <Fact label={from} value={choirLabel(fromId)} />
          <Fact label={to} value={choirLabel(toId)} />
        </dl>
      </section>

      <section className="sheet-section">
        <div className="segmented path-detail-print-hide" role="tablist" aria-label="Sens de lecture">
          {Object.entries(DIRECTIONS).map(([key, d]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={direction === key}
              className={direction === key ? 'is-active' : ''}
              onClick={() => setDirection(key)}
            >
              {d.label}
            </button>
          ))}
        </div>
        <h3 className="h3 sheet-direction-title">
          De {start} vers {end}
          <span className="sheet-direction-sub"> · {DIRECTIONS[direction].sub}</span>
        </h3>
        {dirData.perspective && <p className="sheet-lead">{stripCitations(dirData.perspective)}</p>}

        <div className="sheet-blocks">
          {pick(path.angel_message) && (
            <div className="sheet-block sheet-block-wide">
              <p className="ui-label">Message du sentier</p>
              <blockquote className="practice-quote">{pick(path.angel_message)}</blockquote>
            </div>
          )}
          {pick(path.meditation) && (
            <div className="sheet-block">
              <p className="ui-label">Méditation</p>
              <p>{pick(path.meditation)}</p>
            </div>
          )}
          {pick(pw.expected_experience) && (
            <div className="sheet-block">
              <p className="ui-label">Ce que l’on peut ressentir</p>
              <p>{pick(pw.expected_experience)}</p>
            </div>
          )}
          {pick(path.integration) && (
            <div className="sheet-block">
              <p className="ui-label">Au quotidien</p>
              <p>{pick(path.integration)}</p>
            </div>
          )}
        </div>
      </section>

      {shadows.length > 0 && (
        <section className="sheet-section sheet-shadow">
          <p className="ui-label">Ombre du sentier</p>
          <p className="sheet-muted">
            Un sentier se ferme quand l’une des deux sphères qu’il relie est prise dans son écorce.
          </p>
          {shadows.map(({ id, q, name }) => (
            <div key={id} className="path-shadow">
              <p className="sheet-shadow-name">
                {name} · {q.name}
                {q.translation ? <span className="muted"> ({q.translation})</span> : null}
              </p>
              {q.mechanism && <p>{q.mechanism}</p>}

            </div>
          ))}
          <p className="path-shadow-source">Table des correspondances : tradition hermétique occidentale (Golden Dawn, Crowley). Les sources rabbiniques citées traitent de la notion d’écorce, non de cette attribution.</p>
        </section>
      )}
    </article>
  );
};

export default PathDetail;
