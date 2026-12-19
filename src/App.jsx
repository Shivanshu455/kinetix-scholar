import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext.jsx';
import { useDocumentMeta } from './hooks/useDocumentMeta.js';

import ScrollToTop from './components/ScrollToTop.jsx';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import Modal from './components/Modal.jsx';

const Home = lazy(() => import('./pages/Home/Home.jsx'));
const Tools = lazy(() => import('./pages/Tools.jsx'));
const Templates = lazy(() => import('./pages/Templates.jsx'));
const Prompts = lazy(() => import('./pages/Prompts.jsx'));
const Publish = lazy(() => import('./pages/Publish/Publish.jsx'));
const ResearchLab = lazy(() => import('./pages/ResearchLab/ResearchLab.jsx'));
const DeadlineTracker = lazy(() => import('./pages/DeadlineTracker/DeadlineTracker.jsx'));
const BibtexCleaner = lazy(() => import('./pages/BibtexCleaner/BibtexCleaner.jsx'));
const WordCounter = lazy(() => import('./pages/WordCounter/WordCounter.jsx'));
const CsvToLatex = lazy(() => import('./pages/CsvToLatex/CsvToLatex.jsx'));
const GuidesHub = lazy(() => import('./pages/Guides/GuidesHub.jsx'));
const GuideDetail = lazy(() => import('./pages/Guides/GuideDetail.jsx'));
const Saved = lazy(() => import('./pages/Saved.jsx'));
const About = lazy(() => import('./pages/About.jsx'));
const Privacy = lazy(() => import('./pages/Privacy.jsx'));
const Terms = lazy(() => import('./pages/Terms.jsx'));
const AiUsePolicy = lazy(() => import('./pages/AiUsePolicy.jsx'));
const NotFound = lazy(() => import('./pages/NotFound.jsx'));

const RouteFallback = (
  <main className="flex-1 max-w-[1100px] w-full mx-auto px-5 py-8 min-h-[200px]">
    <p className="text-sm text-[var(--color-ink-soft)]">Loading...</p>
  </main>
);

function AppContent() {
  const {
    inspectTool,
    setInspectTool,
    inspectTemplate,
    setInspectTemplate
  } = useApp();

  useDocumentMeta();

  return (
    <div className="min-h-screen flex flex-col font-sans bg-[#fafaf7] text-[#1a1a1a] selection:bg-[#1f4e9c] selection:text-white">
      <Header />

      <Suspense fallback={RouteFallback}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/ai-research-tools" element={<Tools />} />
          <Route path="/academic-templates" element={<Templates />} />
          <Route path="/academic-prompt-vault" element={<Prompts />} />
          <Route path="/conferences-and-journals" element={<Publish />} />
          <Route path="/utilities" element={<ResearchLab />} />
          <Route path="/utilities/deadline-tracker" element={<DeadlineTracker />} />
          <Route path="/utilities/bibtex-cleaner" element={<BibtexCleaner />} />
          <Route path="/utilities/word-counter" element={<WordCounter />} />
          <Route path="/utilities/csv-to-latex" element={<CsvToLatex />} />
          <Route path="/guides" element={<GuidesHub />} />
          <Route path="/guides/:slug" element={<GuideDetail />} />
          <Route path="/research-lab-pico-builder" element={<Navigate to="/utilities" replace />} />
          <Route path="/research-lifecycle-workflow" element={<Navigate to="/" replace />} />
          <Route path="/saved-instruments" element={<Saved />} />
          <Route path="/about" element={<About />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/ai-use-policy" element={<AiUsePolicy />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>

      <Footer />

      <Modal
        inspectTool={inspectTool}
        onCloseTool={() => setInspectTool(null)}
        inspectTemplate={inspectTemplate}
        onCloseTemplate={() => setInspectTemplate(null)}
      />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <ScrollToTop />
        <AppContent />
      </BrowserRouter>
    </AppProvider>
  );
}
