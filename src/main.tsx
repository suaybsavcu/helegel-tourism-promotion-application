import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import { LanguageProvider } from './contexts/LanguageContext.tsx';
import { TravelCloudProvider } from './contexts/TravelCloudContext.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <LanguageProvider>
      <TravelCloudProvider>
        <App />
      </TravelCloudProvider>
    </LanguageProvider>
  </ErrorBoundary>
);
