import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { analyzeNatalChart } from './apiClient';
import { loadAstroSession, saveAstroSession, patchAstroSession, clearAstroSession } from './persistentStore';

const AstroSessionContext = createContext(null);

/** Session natale unique partagée par toutes les pages (formulaire, analyse, date d'enregistrement). */
export function AstroSessionProvider({ children }) {
  const [form, setForm] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [savedAt, setSavedAt] = useState(null);
  const [loaded, setLoaded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const session = loadAstroSession();
    if (session?.form) setForm(session.form);
    if (session?.analysis) setAnalysis(session.analysis);
    if (session?.savedAt) setSavedAt(session.savedAt);
    setLoaded(true);
  }, []);

  const analyze = useCallback(async (formData) => {
    setLoading(true);
    setError('');
    try {
      const result = await analyzeNatalChart(formData);
      setAnalysis(result);
      setForm(formData);
      saveAstroSession({ form: formData, analysis: result });
      setSavedAt(new Date().toISOString());
      return result;
    } catch (err) {
      setError(err.message);
      patchAstroSession({ form: formData });
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const clear = useCallback(() => {
    clearAstroSession();
    setForm(null);
    setAnalysis(null);
    setSavedAt(null);
    setError('');
  }, []);

  const value = useMemo(
    () => ({
      form,
      analysis,
      savedAt,
      loaded,
      loading,
      error,
      hasReading: Boolean(analysis?.planets?.length),
      analyze,
      clear,
    }),
    [form, analysis, savedAt, loaded, loading, error, analyze, clear]
  );

  return <AstroSessionContext.Provider value={value}>{children}</AstroSessionContext.Provider>;
}

export function useAstroSession() {
  const ctx = useContext(AstroSessionContext);
  if (!ctx) throw new Error('useAstroSession doit être utilisé dans <AstroSessionProvider>');
  return ctx;
}
