import React from 'react';
import './AspectFlowModal.css';
import Modal from './Modal';
import { AspectReading } from './reading/SephirahChapter';
import { buildAspectReading } from '../lib/readingModel';
import { useAstroSession } from '../lib/AstroSessionContext';
import { aspectOf, planetLabel, ASPECT_NATURES, PLANET_THEMES } from '../lib/astroFormat';

const ASPECT_WORK = {
  square:
    'Repérer le schéma qui se répète et accueillir la friction comme une invitation à changer d’habitude. Le carré demande un acte concret et un cadre neuf.',
  opposition:
    'Reconnaître les deux besoins comme légitimes, puis ouvrir un troisième espace où la polarité devient complémentarité. C’est l’apprentissage de l’équilibre.',
  quincunx:
    'Pas de solution frontale : un travail patient d’ajustements, d’acceptation et de petites corrections successives. C’est l’aspect du discernement.',
};
ASPECT_WORK.inconjunct = ASPECT_WORK.quincunx;

const Pole = ({ planet, sephirahName }) => (
  <div className="flow-pole">
    <p className="flow-pole-planet">{planetLabel(planet)}</p>
    <p className="flow-pole-sephirah">{sephirahName}</p>
    {PLANET_THEMES[planet] && <p className="flow-pole-meaning">{PLANET_THEMES[planet]}</p>}
  </div>
);

const AspectFlowModal = ({ flow, onClose }) => {
  const { analysis } = useAstroSession();
  if (!flow) return null;
  const planets = analysis?.planets || [];
  const points = [...planets, ...(analysis?.points || [])];
  const asp = aspectOf(flow.aspect);
  const nature = ASPECT_NATURES[flow.aspect];
  const fromSide = buildAspectReading(flow.fromSephirahName, { aspect: flow.aspect, target_planet: flow.toPlanet }, points);
  const toSide =
    flow.fromSephirahName !== flow.toSephirahName
      ? buildAspectReading(flow.toSephirahName, { aspect: flow.aspect, target_planet: flow.fromPlanet }, points)
      : null;

  return (
    <Modal onClose={onClose} className={`flow-modal tone-${asp.tone}`} label={`${asp.label} ${flow.fromPlanet} ${flow.toPlanet}`}>
      <button type="button" className="modal-close" onClick={onClose} aria-label="Fermer">
        ×
      </button>

      <header className="flow-modal-head">
        <span className="eyebrow">
          {asp.label} · {asp.angle}
        </span>
        <h2 className="h2">
          {planetLabel(flow.fromPlanet)} <span className="flow-modal-glyph glyph">{asp.glyph}</span>{' '}
          {planetLabel(flow.toPlanet)}
        </h2>
        {nature && <p className="muted flow-modal-nature">{nature}</p>}
      </header>

      <div className="flow-poles">
        <Pole planet={flow.fromPlanet} sephirahName={flow.fromSephirahName} />
        <span className="flow-poles-link" aria-hidden />
        <Pole planet={flow.toPlanet} sephirahName={flow.toSephirahName} />
      </div>

      <div className="flow-modal-body">
        <section>
          <p className="ui-label flow-side-label">Vu depuis {flow.fromSephirahName}</p>
          <AspectReading item={fromSide} />
        </section>
        {toSide && (
          <section>
            <p className="ui-label flow-side-label">Vu depuis {flow.toSephirahName}</p>
            <AspectReading item={toSide} />
          </section>
        )}
        {ASPECT_WORK[flow.aspect] && (
          <section className="flow-work">
            <p className="ui-label">Travail conseillé</p>
            <p>{ASPECT_WORK[flow.aspect]}</p>
          </section>
        )}
      </div>
    </Modal>
  );
};

export default AspectFlowModal;
