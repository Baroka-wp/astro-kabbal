import React, { Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAstroSession } from '../lib/AstroSessionContext';
import { buildReading, buildSynthesis } from '../lib/readingModel';
import { genie } from '../lib/shemHaMephorash';
import { buildNatalDescription } from '../lib/natalDescription';
import { localizeChartSvg } from '../lib/chartSvg';
import SimpleMarkdown from '../components/SimpleMarkdown';
import {
  aspectOf,
  formatBirthDate,
  formatBirthPlace,
  formatDegree,
  planetLabel,
  signOf,
  DIGNITY_LABELS,
  PLANET_GLYPHS,
} from '../lib/astroFormat';
import pathsData from '../data/pathsData.json';
import TreeOfLife from '../components/TreeOfLife';
import PathDetail from '../components/PathDetail';
import AspectFlowModal from '../components/AspectFlowModal';
import Modal from '../components/Modal';
import SephirahChapter from '../components/reading/SephirahChapter';
import './ThemePage.css';

const PdfExportButton = lazy(() => import('../components/PdfExportButton'));

const SECTIONS = [
  { id: 'essentiel', label: 'L’essentiel' },
  { id: 'portrait', label: 'Thème astral' },
  { id: 'arbre', label: 'Votre Arbre' },
  { id: 'lecture', label: 'Lecture des Sephiroth' },
  { id: 'aspects', label: 'Aspects' },
  { id: 'positions', label: 'Positions' },
  { id: 'anges', label: 'Anges' },
  { id: 'carte', label: 'Carte du ciel' },
];

function useScrollSpy(ids, ready) {
  const [active, setActive] = useState(ids[0]);
  useEffect(() => {
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean);
    if (!els.length || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: '-30% 0px -60% 0px' }
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [ids, ready]);
  return active;
}

function Synthesis({ reading }) {
  return (
    <div className="synthesis prose">
      {buildSynthesis(reading).map((para) => (
        <SimpleMarkdown key={para} source={para} />
      ))}
    </div>
  );
}

function BigThree({ reading, onOpenChapter }) {
  return (
    <div className="big-three">
      {reading.bigThree.map(({ name, planet, sephirah }) => {
        const sign = signOf(planet?.sign);
        return (
          <article key={name} className="big-three-card">
            <div className="big-three-top">
              <span className="big-three-sign glyph" aria-hidden>
                {sign.glyph || '·'}
              </span>
              <span className="ui-label">{name === 'Ascendant' ? 'Ascendant' : `${planetLabel(name)} en`}</span>
            </div>
            <h3 className="big-three-title">{planet ? sign.name : 'Non calculé'}</h3>
            {planet && (
              <p className="big-three-meta">
                {formatDegree(planet.position)}
                {planet.house ? ` · maison ${planet.house}` : ''}
              </p>
            )}
            {sign.keywords && <p className="big-three-keywords">{sign.keywords}</p>}
            {sephirah && (
              <button type="button" className="big-three-link" onClick={() => onOpenChapter(sephirah.id)}>
                <span className="hebrew">{sephirah.hebrew}</span>
                <span>
                  Relié à {sephirah.name} <span className="muted">· {sephirah.meaning}</span>
                </span>
              </button>
            )}
          </article>
        );
      })}
    </div>
  );
}

function Dominants({ dominants }) {
  const Group = ({ title, items, top }) => (
    <div className="dominant-group">
      <p className="ui-label">{title}</p>
      <ul>
        {items.map((it) => (
          <li key={it.name} className={it.name === top ? 'is-top' : ''}>
            <span className="dominant-name">{it.name}</span>
            <span className="dominant-bar" aria-hidden>
              <span style={{ width: `${it.pct}%` }} />
            </span>
            <span className="dominant-pct">{it.pct} %</span>
          </li>
        ))}
      </ul>
    </div>
  );
  return (
    <div className="dominants">
      <Group title="Éléments" items={dominants.elements} top={dominants.topElement} />
      <Group title="Modes" items={dominants.modes} top={dominants.topMode} />
    </div>
  );
}

function TreeRanking({ reading, onOpenChapter }) {
  const ranked = [...reading.tense, ...reading.supports];
  return (
    <ol className="tree-ranking">
      {ranked.map((c) => (
        <li key={c.id}>
          <button type="button" onClick={() => onOpenChapter(c.id)}>
            <span className="tree-ranking-hebrew hebrew">{c.hebrew}</span>
            <span className="tree-ranking-main">
              <span className="tree-ranking-name">{c.name}</span>
              <span className="tree-ranking-planet">
                <span className="glyph">{c.planetSymbol}</span> {c.planetName ? planetLabel(c.planetName) : '—'}
              </span>
            </span>
            <span className="tree-ranking-meter">
              <span className={`meter tone-${c.level.tone}`}>
                <span style={{ width: `${Math.max(4, c.score || 0)}%` }} />
              </span>
              <span className="tree-ranking-level">{c.level.label}</span>
            </span>
          </button>
        </li>
      ))}
    </ol>
  );
}

export default function ThemePage() {
  const { analysis, loaded, hasReading } = useAstroSession();
  const reading = useMemo(() => buildReading(analysis), [analysis]);
  const description = useMemo(() => buildNatalDescription(analysis, reading), [analysis, reading]);
  const [openIds, setOpenIds] = useState(() => new Set());
  const [pathId, setPathId] = useState(null);
  const [flow, setFlow] = useState(null);
  const sectionIds = useMemo(() => SECTIONS.map((s) => s.id), []);
  const active = useScrollSpy(sectionIds, Boolean(loaded && reading));

  useEffect(() => {
    if (reading?.tense?.[0]) setOpenIds(new Set([reading.tense[0].id]));
  }, [reading]);

  const toggleChapter = useCallback((id, isOpen) => {
    setOpenIds((prev) => {
      if (prev.has(id) === isOpen) return prev;
      const next = new Set(prev);
      if (isOpen) next.add(id);
      else next.delete(id);
      return next;
    });
  }, []);

  const openChapter = useCallback((id) => {
    setOpenIds((prev) => new Set(prev).add(id));
    requestAnimationFrame(() => {
      document.getElementById(`sephirah-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }, []);

  if (!loaded) return null;

  if (!hasReading || !reading) {
    return (
      <section className="section">
        <div className="container container-narrow theme-empty">
          <span className="eyebrow">Mon thème</span>
          <h1 className="h2">Votre lecture vous attend</h1>
          <p className="lead">
            Renseignez votre date, votre heure et votre ville de naissance pour projeter votre ciel sur l’Arbre de Vie.
          </p>
          <Link to="/" className="btn btn-primary">
            Calculer mon thème
          </Link>
        </div>
      </section>
    );
  }

  const selectedPath = (pathsData?.paths || []).find((p) => p.id === pathId);
  const profile = reading.profile;

  return (
    <div className="theme">
      <header className="theme-hero">
        <div className="container theme-hero-inner">
          <div>
            <span className="eyebrow">Thème astro-kabbalistique</span>
            <h1 className="display theme-title">{formatBirthDate(profile.birth_date)}</h1>
            <p className="theme-meta">
              <span>{profile.birth_time}</span>
              <span aria-hidden>·</span>
              <span>{formatBirthPlace(profile)}</span>
            </p>
          </div>
          <div className="theme-hero-actions">
            <Suspense fallback={<span className="btn btn-primary" aria-busy="true">Préparation…</span>}>
              <PdfExportButton analysis={analysis} />
            </Suspense>
            <Link to="/?edit=1" className="btn btn-secondary">
              Modifier
            </Link>
          </div>
        </div>
      </header>

      <nav className="theme-subnav" aria-label="Sections de la lecture">
        <div className="container theme-subnav-inner">
          {SECTIONS.map((s) => (
            <a key={s.id} href={`#${s.id}`} className={active === s.id ? 'is-active' : ''}>
              {s.label}
            </a>
          ))}
        </div>
      </nav>

      <section id="essentiel" className="section theme-section">
        <div className="container">
          <div className="essentiel-grid">
            <div>
              <div className="section-head">
                <span className="eyebrow">L’essentiel</span>
                <h2 className="h2">Votre ciel en quelques mots</h2>
              </div>
              <Synthesis reading={reading} />
            </div>
            <div className="card card-pad">
              <Dominants dominants={reading.dominants} />
              <p className="dominants-note">
                Soleil, Lune et Ascendant comptent double. La carte du ciel, plus bas, affiche ses propres
                pourcentages, calculés sans pondération.
              </p>
            </div>
          </div>
          <BigThree reading={reading} onOpenChapter={openChapter} />
        </div>
      </section>

      <section id="portrait" className="section theme-section">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">Thème astral</span>
            <h2 className="h2">Ce que dit votre ciel de naissance</h2>
            <p className="lead">
              Avant l’Arbre de Vie, voici votre thème tel que l’astrologie le lit : vos luminaires, vos planètes
              personnelles et les aspects qui vous marquent le plus.
            </p>
          </div>
          <div className="portrait-grid">
            {description.portrait.map((item) => (
              <article key={item.key} className="portrait-card">
                <h3 className="portrait-title">{item.title}</h3>
                <p>{item.text}</p>
              </article>
            ))}
          </div>

          <h3 className="h3 portrait-subtitle">Vos aspects majeurs</h3>
          {description.hasAspectData ? (
            <ol className="major-aspects">
              {description.aspects.map((a) => (
                <li key={a.key} className={`major-aspect tone-${a.tone}`}>
                  <span className="major-aspect-glyph glyph" aria-hidden>
                    {a.glyph}
                  </span>
                  <div>
                    <p className="major-aspect-title">
                      {a.title}
                      <span className="major-aspect-orb">orbe {a.orb}</span>
                    </p>
                    <p>{a.text}</p>
                    <p className="major-aspect-advice">{a.advice}</p>
                    {a.dissociated && <p className="major-aspect-note">{a.dissociatedNote}</p>}
                    {a.tree && <p className="major-aspect-tree">{a.tree}</p>}
                  </div>
                </li>
              ))}
            </ol>
          ) : (
            <p className="muted">
              Recalculez votre thème (bouton « Modifier ») pour afficher vos aspects majeurs : cette lecture a été
              enregistrée avant leur ajout.
            </p>
          )}
        </div>
      </section>

      <section id="arbre" className="section theme-section theme-section-alt">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">Votre Arbre</span>
            <h2 className="h2">Vos planètes sur les dix Sephiroth</h2>
            <p className="lead">
              Chaque sphère reçoit la planète qui lui correspond. Les lignes en pointillés sont les aspects difficiles :
              touchez une sphère, un sentier ou une tension pour en lire le sens.
            </p>
          </div>
          <div className="arbre-grid">
            <div className="card arbre-tree">
              <TreeOfLife
                paths={pathsData?.paths || []}
                selectedPathId={pathId}
                onSelectPath={(id) => setPathId(id)}
                selectedSephirahId={null}
                onSelectSephirah={openChapter}
                astroEnabled
                astroSephirothScores={analysis?.sephiroth_scores || []}
                astroPlanets={analysis?.planets || []}
                onSelectAspectFlow={setFlow}
              />
            </div>
            <div>
              <p className="ui-label arbre-ranking-title">De la plus sollicitée à la plus libre</p>
              <TreeRanking reading={reading} onOpenChapter={openChapter} />
            </div>
          </div>
        </div>
      </section>

      <section id="lecture" className="section theme-section">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">Lecture des Sephiroth</span>
            <h2 className="h2">Ce que dit chaque sphère</h2>
          </div>

          {reading.tense.length > 0 && (
            <div className="chapter-group">
              <div className="chapter-group-head">
                <h3 className="h3">Vos zones de travail</h3>
                <p className="muted">
                  {reading.tense.length} sphère{reading.tense.length > 1 ? 's' : ''} en tension : la lecture complète,
                  avec le génie réparateur de chaque aspect.
                </p>
              </div>
              {reading.tense.map((c) => (
                <SephirahChapter
                  key={c.id}
                  chapter={c}
                  open={openIds.has(c.id)}
                  onToggle={toggleChapter}
                  onOpenPath={setPathId}
                />
              ))}
            </div>
          )}

          {reading.supports.length > 0 && (
            <div className="chapter-group">
              <div className="chapter-group-head">
                <h3 className="h3">Vos appuis</h3>
                <p className="muted">Les sphères où l’énergie circule librement.</p>
              </div>
              {reading.supports.map((c) => (
                <SephirahChapter
                  key={c.id}
                  chapter={c}
                  open={openIds.has(c.id)}
                  onToggle={toggleChapter}
                  onOpenPath={setPathId}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      <section id="aspects" className="section theme-section theme-section-alt">
        <div className="container container-narrow">
          <div className="section-head">
            <span className="eyebrow">Aspects</span>
            <h2 className="h2">Les tensions entre vos sphères</h2>
            <p className="lead">
              Un aspect difficile relie deux planètes, donc deux sphères de l’Arbre. Chacune est détaillée dans son
              chapitre ; ici, la vue d’ensemble.
            </p>
          </div>
          {reading.flows.length > 0 ? (
            <ul className="flow-list">
              {reading.flows.map((f) => {
                const asp = aspectOf(f.aspect);
                return (
                  <li key={f.key}>
                    <button type="button" className={`flow-row tone-${asp.tone}`} onClick={() => setFlow(f)}>
                      <span className="flow-glyph glyph">{asp.glyph}</span>
                      <span className="flow-main">
                        <span className="flow-planets">
                          {planetLabel(f.fromPlanet)} {asp.label.toLowerCase()} {planetLabel(f.toPlanet)}
                        </span>
                        <span className="flow-sephiroth">
                          {f.fromSephirahName} ↔ {f.toSephirahName}
                        </span>
                      </span>
                      <span className="link-arrow">Lire →</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="muted">Aucun aspect difficile ne relie deux sphères de votre Arbre.</p>
          )}
        </div>
      </section>

      <section id="positions" className="section theme-section">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">Positions</span>
            <h2 className="h2">Vos planètes au moment de la naissance</h2>
          </div>
          <div className="card card-pad table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Planète</th>
                  <th>Signe</th>
                  <th>Position</th>
                  <th>Maison</th>
                  <th>Dignité</th>
                  <th>Sephirah</th>
                  <th>Charge</th>
                </tr>
              </thead>
              <tbody>
                {reading.planets.map((p) => {
                  const sign = signOf(p.sign);
                  const sephId = reading.sephirahIdByPlanet[p.name];
                  const chapter = reading.chapters.find((c) => c.id === sephId);
                  return (
                    <tr key={p.name}>
                      <td>
                        <span className="pos-planet">
                          <span className="pos-glyph glyph">{PLANET_GLYPHS[p.name] || '·'}</span>
                          {planetLabel(p.name)}
                        </span>
                      </td>
                      <td>
                        <span className="glyph pos-sign-glyph">{sign.glyph}</span> {sign.name}
                      </td>
                      <td className="num">
                        {formatDegree(p.position)}
                        {p.retrograde ? <span className="pos-retro" title="Rétrograde"> R</span> : null}
                      </td>
                      <td className="num">{p.house || '—'}</td>
                      <td>{DIGNITY_LABELS[p.dignity_status] || '—'}</td>
                      <td>
                        {chapter ? (
                          <button type="button" className="table-link" onClick={() => openChapter(chapter.id)}>
                            {chapter.name}
                          </button>
                        ) : (
                          <span className="muted">—</span>
                        )}
                      </td>
                      <td>
                        {p.name === 'Ascendant' ? (
                          <span className="muted">—</span>
                        ) : (
                          <span className="pos-charge">
                            <span className={`meter tone-${p.blocked_score >= 60 ? 'high' : p.blocked_score >= 30 ? 'mid' : 'low'}`}>
                              <span style={{ width: `${Math.max(4, p.blocked_score || 0)}%` }} />
                            </span>
                            <span className="num">{p.blocked_score}</span>
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="table-note muted">
            Charge : indice de 0 à 100 combinant aspects difficiles (50 %), dignité affaiblie (30 %) et maison
            difficile (20 %).
          </p>
        </div>
      </section>

      <section id="anges" className="section theme-section theme-section-alt">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">Anges</span>
            <h2 className="h2">Vos génies du Shem ha-Mephorash</h2>
            <p className="lead">
              Chaque génie régit 5° du zodiaque. Voici, pour chacun de vos points, le génie qui régit son degré, avec
              son psaume. Les génies réparateurs de vos aspects figurent, eux, dans chaque chapitre de la lecture.
            </p>
          </div>
          <div className="angel-cards">
            {reading.angels.map(({ planet, quinary, sephirah }) => (
              <article key={planet.name} className="angel-card">
                <p className="angel-card-planet">
                  <span className="glyph">{PLANET_GLYPHS[planet.name] || '·'}</span> {planetLabel(planet.name)}
                  <span className="muted">
                    {' '}
                    · {signOf(planet.sign).name} {formatDegree(planet.position)}
                  </span>
                </p>
                {quinary ? (
                  <>
                    <h3 className="angel-card-name">
                      <span className="angel-card-n">{quinary.number}</span> {quinary.name}
                    </h3>
                    <p className="angel-card-range">
                      {quinary.range}
                      {genie(quinary.number)?.psalm ? ` · ${genie(quinary.number).psalm}` : ''}
                    </p>
                  </>
                ) : (
                  <p className="muted">Degré indisponible</p>
                )}
                <p className="angel-card-foot">
                  {sephirah ? <span className="muted">{sephirah.name}</span> : null}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="carte" className="section theme-section">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">Carte du ciel</span>
            <h2 className="h2">Votre thème natal</h2>
          </div>
          {analysis?.chart_svg ? (
            <div
              className="card chart-card"
              dangerouslySetInnerHTML={{
                __html: localizeChartSvg(analysis.chart_svg, {
                  title: `Thème natal · ${formatBirthDate(profile.birth_date)}`,
                }),
              }}
            />
          ) : (
            <p className="muted">La carte n’a pas été conservée. Recalculez votre thème pour l’afficher.</p>
          )}
        </div>
      </section>

      <section className="section theme-next">
        <div className="container">
          <div className="theme-next-grid">
            <Link to="/biorythme" className="module-next">
              <span className="eyebrow">Continuer</span>
              <span className="h3">Votre biorythme des 72 anges</span>
              <span className="link-arrow">Voir l’ange du jour →</span>
            </Link>
            <Link to="/explorer" className="module-next">
              <span className="eyebrow">Approfondir</span>
              <span className="h3">L’Arbre de Vie et ses 22 sentiers</span>
              <span className="link-arrow">Explorer l’Arbre →</span>
            </Link>
            <Link to="/reparation" className="module-next">
              <span className="eyebrow">Réparer</span>
              <span className="h3">La réparation par les 72 génies</span>
              <span className="link-arrow">Ouvrir la Réparation →</span>
            </Link>
          </div>
        </div>
      </section>

      {selectedPath && (
        <Modal onClose={() => setPathId(null)} label={`Sentier ${selectedPath.letter?.transliteration}`}>
          <PathDetail path={selectedPath} onBack={() => setPathId(null)} />
        </Modal>
      )}

      {flow && <AspectFlowModal flow={flow} onClose={() => setFlow(null)} />}
    </div>
  );
}
