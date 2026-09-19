import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import pathsData from '../data/pathsData.json';
import sephirothData from '../data/sephirothData.json';
import TreeOfLife from '../components/TreeOfLife';
import PathDetail from '../components/PathDetail';
import SephirahDetail from '../components/SephirahDetail';
import AspectFlowModal from '../components/AspectFlowModal';
import Modal from '../components/Modal';
import { useAstroSession } from '../lib/AstroSessionContext';
import { levelOf } from '../lib/astroFormat';

const LETTER_GROUPS = [
  { type: 'Lettre Mère', title: 'Les trois mères' },
  { type: 'Lettre Double', title: 'Les sept doubles' },
  { type: 'Lettre Simple', title: 'Les douze simples' },
];

function ExplorerPage() {
  const { analysis, hasReading } = useAstroSession();
  const [pathId, setPathId] = useState(null);
  const [sephirahId, setSephirahId] = useState(null);
  const [flow, setFlow] = useState(null);

  const paths = useMemo(() => (Array.isArray(pathsData?.paths) ? pathsData.paths : []), []);
  const sephiroth = Array.isArray(sephirothData?.sephiroth) ? sephirothData.sephiroth : [];
  const scores = analysis?.sephiroth_scores || [];
  const scoreById = Object.fromEntries(scores.map((s) => [s.sephirah_id, s]));

  const selectedPath = paths.find((p) => p.id === pathId);
  const selectedSephirah = sephiroth.find((s) => s.id === sephirahId);

  const openPath = (id) => {
    setSephirahId(null);
    setFlow(null);
    setPathId(id);
  };
  const openSephirah = (id) => {
    setPathId(null);
    setFlow(null);
    setSephirahId(id);
  };
  const closeAll = () => {
    setPathId(null);
    setSephirahId(null);
    setFlow(null);
  };

  const groupedPaths = LETTER_GROUPS.map((g) => ({
    ...g,
    items: paths.filter((p) => p.letter?.type === g.type),
  })).filter((g) => g.items.length > 0);
  const ungrouped = paths.filter((p) => !LETTER_GROUPS.some((g) => g.type === p.letter?.type));

  return (
    <div className="explorer">
      <header className="page-hero">
        <div className="container">
          <span className="eyebrow">L’Arbre de Vie</span>
          <h1 className="display">Dix sphères, vingt-deux sentiers</h1>
          <p className="lead page-hero-lead">
            Touchez une sphère pour lire son sens, son ange et son ombre. Touchez un sentier pour le parcourir dans
            le sens de la descente ou du retour.
          </p>
          {hasReading ? (
            <p className="explorer-banner">
              <span className="explorer-banner-dot" aria-hidden />
              Votre thème est projeté sur l’Arbre.
              <Link to="/theme" className="link-arrow">
                Lire mon thème →
              </Link>
            </p>
          ) : (
            <p className="explorer-banner">
              Calculez votre thème pour voir vos planètes sur l’Arbre.
              <Link to="/" className="link-arrow">
                Calculer →
              </Link>
            </p>
          )}
        </div>
      </header>

      <section className="section explorer-section">
        <div className="container explorer-grid">
          <div className="card explorer-tree">
            <TreeOfLife
              paths={paths}
              selectedPathId={pathId}
              onSelectPath={openPath}
              selectedSephirahId={sephirahId}
              onSelectSephirah={openSephirah}
              astroEnabled={hasReading}
              astroSephirothScores={scores}
              astroPlanets={analysis?.planets || []}
              onSelectAspectFlow={(f) => {
                closeAll();
                setFlow(f);
              }}
            />
          </div>

          <div className="explorer-index">
            <div className="explorer-index-block">
              <h2 className="h3">Les Sephiroth</h2>
              <ol className="seph-index">
                {sephiroth.map((s) => {
                  const score = scoreById[s.id];
                  const level = score ? levelOf(score.level) : null;
                  return (
                    <li key={s.id}>
                      <button type="button" onClick={() => openSephirah(s.id)}>
                        <span className="seph-index-n">{s.id}</span>
                        <span className="seph-index-name">
                          {s.name}
                          <span className="muted"> · {s.meaning}</span>
                        </span>
                        <span className="seph-index-hebrew hebrew">{s.hebrew}</span>
                        {level && <span className={`seph-index-dot tone-${level.tone}`} title={level.label} />}
                      </button>
                    </li>
                  );
                })}
              </ol>
            </div>

            <div className="explorer-index-block">
              <h2 className="h3">Les sentiers</h2>
              {[...groupedPaths, ...(ungrouped.length ? [{ type: 'autres', title: 'Autres', items: ungrouped }] : [])].map(
                (g) => (
                  <div key={g.type} className="letter-group">
                    <p className="ui-label">{g.title}</p>
                    <div className="letter-grid">
                      {g.items.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          className="letter-tile"
                          onClick={() => openPath(p.id)}
                          title={`${p.letter?.transliteration} : ${p.connections?.from} — ${p.connections?.to}`}
                        >
                          <span className="letter-tile-hebrew hebrew">{p.letter?.hebrew}</span>
                          <span className="letter-tile-name">{p.letter?.transliteration}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )
              )}
            </div>
          </div>
        </div>
      </section>

      {selectedPath && (
        <Modal onClose={closeAll} label={`Sentier ${selectedPath.letter?.transliteration}`}>
          <PathDetail path={selectedPath} onBack={closeAll} />
        </Modal>
      )}

      {selectedSephirah && (
        <Modal onClose={closeAll} label={selectedSephirah.name}>
          <SephirahDetail
            sephirah={selectedSephirah}
            onBack={closeAll}
            astroSephirahData={scoreById[selectedSephirah.id]}
            astroPlanets={analysis?.planets || []}
            onOpenPath={openPath}
          />
        </Modal>
      )}

      {flow && <AspectFlowModal flow={flow} onClose={closeAll} />}
    </div>
  );
}

export default ExplorerPage;
