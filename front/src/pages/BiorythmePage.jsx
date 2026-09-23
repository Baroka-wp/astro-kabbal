import React, { Suspense, lazy, useMemo, useState } from 'react';
import AstroInputForm from '../components/AstroInputForm';
import BiorythmeTable from '../components/BiorythmeTable';
import { useAstroSession } from '../lib/AstroSessionContext';
import { findPlanet, formatDegree, signOf } from '../lib/astroFormat';
import './BiorythmePage.css';

const PdfExportButton = lazy(() => import('../components/PdfExportButton'));

class BiorythmeErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'Erreur inconnue' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <section className="bio-setup">
          <h2 className="h3">Le module Biorythme a rencontré une erreur</h2>
          <p>{this.state.message}</p>
          <p>Rechargez la page, ou relancez le calcul natal depuis « Modifier mes données ».</p>
        </section>
      );
    }
    return this.props.children;
  }
}

export default function BiorythmePage() {
  const { analysis, form, loaded, loading, error, analyze } = useAstroSession();
  const [referenceDate, setReferenceDate] = useState(() => new Date().toISOString().slice(0, 10));

  const sun = useMemo(() => findPlanet(analysis?.planets, 'Soleil'), [analysis]);
  const birthDate = analysis?.profile?.birth_date || form?.birth_date || '';

  return (
    <div className="bio-page">
      <header className="page-hero">
        <div className="container page-hero-row">
          <div>
            <span className="eyebrow">Biorythme</span>
            <h1 className="display">Les 72 génies de votre année</h1>
            <p className="lead page-hero-lead">
              À partir de votre anniversaire, chaque jour est confié à l’un des 72 génies du Shem ha-Mephorash, dans
              l’ordre. Les jours qui tombent sur un aspect exact sont des seuils à accueillir.
            </p>
          </div>
          {analysis && (
            <Suspense fallback={null}>
              <PdfExportButton analysis={analysis} className="btn btn-secondary" />
            </Suspense>
          )}
        </div>
      </header>

      <div className="container bio-container">
        <BiorythmeErrorBoundary>
          {!sun ? (
            <section className="bio-setup">
              <h2 className="h3">Vos données de naissance</h2>
              <p>
                Le biorythme part du degré de votre Soleil natal. Vos données sont enregistrées une fois pour toutes
                les lectures.
              </p>
              {loaded && (
                <AstroInputForm onSubmit={analyze} loading={loading} error={error} initialValues={form} />
              )}
            </section>
          ) : (
            <>
              <section className="bio-controls">
                <div className="bio-natal-preview">
                  <span className="ui-label">Soleil natal</span>
                  <strong>
                    {signOf(sun.sign).name} {formatDegree(sun.position)}
                  </strong>
                </div>
              </section>

              <BiorythmeTable
                natalAbsDegree={sun.absolute_degree}
                birthDate={birthDate}
                referenceDate={referenceDate}
                onReferenceDateChange={(value) => value && setReferenceDate(value)}
              />
            </>
          )}
        </BiorythmeErrorBoundary>
      </div>
    </div>
  );
}
