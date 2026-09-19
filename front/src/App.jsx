import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import './App.css';
import { AstroSessionProvider } from './lib/AstroSessionContext';
import SiteLayout from './components/layout/SiteLayout';
import LandingPage from './pages/LandingPage';
import ThemePage from './pages/ThemePage';
import ExplorerPage from './pages/ExplorerPage';
import TikkounPage from './pages/TikkounPage';
import BiorythmePage from './pages/BiorythmePage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function App() {
  return (
    <BrowserRouter>
      <AstroSessionProvider>
        <ScrollToTop />
        <SiteLayout>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/theme" element={<ThemePage />} />
            <Route path="/explorer" element={<ExplorerPage />} />
            <Route path="/reparation" element={<TikkounPage />} />
            <Route path="/tikkoun" element={<Navigate to="/reparation" replace />} />
            <Route path="/biorythme" element={<BiorythmePage />} />
            <Route path="*" element={<LandingPage />} />
          </Routes>
        </SiteLayout>
      </AstroSessionProvider>
    </BrowserRouter>
  );
}

export default App;
