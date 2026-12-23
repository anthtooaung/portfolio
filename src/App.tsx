import { TooltipProvider } from '@/components/ui/tooltip';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { DefaultLayout } from '@/components/layout/DefaultLayout';
import { ErrorBoundary } from '@/components/shared/ErrorBoundary';
import { ScrollToTop } from '@/components/layout/ScrollToTop';
import { Home } from './pages/Home';
import { ResumePage } from './pages/Resume';
import { CertificatesPage } from './pages/Certificates';
import { NotFound } from './pages/NotFound';

import { SiteProvider } from './components/shared/SiteProvider';
import { Admin } from './pages/Admin';
function App() {
  return (
    <TooltipProvider>
      <SiteProvider>
        <BrowserRouter>
          <ScrollToTop />
          <ErrorBoundary>
            <Routes>
              <Route path="/admin" element={<Admin />} />
              <Route element={<DefaultLayout />}>
                <Route path="/" element={<Home />} />
                <Route path="/resume" element={<ResumePage />} />
                <Route path="/certificates" element={<CertificatesPage />} />
                <Route
                  path="/certificates/:skill"
                  element={<CertificatesPage />}
                />
                <Route path="*" element={<NotFound />} />
              </Route>
            </Routes>
          </ErrorBoundary>
        </BrowserRouter>
      </SiteProvider>
    </TooltipProvider>
  );
}

export default App;
