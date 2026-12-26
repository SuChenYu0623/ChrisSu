import { lazy, Suspense } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { NavigationBar } from './components/NavigationBar';
import { navItems } from './data/nav';

const IntroductionPage = lazy(() => import('./pages/IntroductionPage'));
const ProjectsPage = lazy(() => import('./pages/ProjectsPage'));
const NotesPage = lazy(() => import('./pages/NotesPage'));
const ToolsPage = lazy(() => import('./pages/ToolsPage'));
const PhotoPage = lazy(() => import('./pages/PhotoPage'));

export default function App() {
  return (
    <HashRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <NavigationBar items={navItems} />
      <div className="App-content">
        <ErrorBoundary>
          <Suspense fallback={null}>
            <Routes>
              <Route path="/" element={<Navigate to="/introduction" replace />} />
              <Route path="/introduction" element={<IntroductionPage />} />
              <Route path="/projects/*" element={<ProjectsPage />} />
              <Route path="/notes/*" element={<NotesPage />} />
              <Route path="/tools/*" element={<ToolsPage />} />
              <Route path="/photos/*" element={<PhotoPage />} />
              <Route path="*" element={<Navigate to="/introduction" replace />} />
            </Routes>
          </Suspense>
        </ErrorBoundary>
      </div>
    </HashRouter>
  );
}
