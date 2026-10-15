import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { DashboardPage } from './pages/DashboardPage';
import { PredictorPage } from './pages/PredictorPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { ModelInfoPage } from './pages/ModelInfoPage';
import { HistoryPage } from './pages/HistoryPage';
import { api } from './lib/api';
import type { 
  HealthStatus, 
  MetadataResponse, 
  ModelInfoResponse, 
  HistoryItem, 
  MatchPredictionRequest,
  MatchPredictionResponse
} from './types';
import { AlertCircle, RefreshCw } from 'lucide-react';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('predictor');
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [metadata, setMetadata] = useState<MetadataResponse | null>(null);
  const [modelInfo, setModelInfo] = useState<ModelInfoResponse | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [initialMatchData, setInitialMatchData] = useState<MatchPredictionRequest | null>(null);
  const [backendError, setBackendError] = useState<string | null>(null);

  // Fetch initial app data
  const loadInitialData = async () => {
    try {
      const [healthData, metaData, infoData, historyData] = await Promise.all([
        api.checkHealth().catch(() => ({ status: 'degraded' as const, version: '1.0.0' })),
        api.getMetadata().catch(() => null),
        api.getModelInfo().catch(() => null),
        api.getHistory().catch(() => []),
      ]);

      setHealth(healthData);
      setMetadata(metaData);
      setModelInfo(infoData);
      setHistory(historyData);
      setBackendError(null);
    } catch (err: any) {
      console.warn('Backend connection warning:', err);
      setBackendError('FastAPI backend is currently offline. Start the backend with: uvicorn backend.app.main:app --reload');
    }
  };

  useEffect(() => {
    loadInitialData();
    // Poll health every 30 seconds
    const interval = setInterval(() => {
      api.checkHealth()
        .then((h) => {
          setHealth(h);
          setBackendError(null);
        })
        .catch(() => {
          setHealth({ status: 'degraded', version: '1.0.0' });
        });
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  const handlePredictionSuccess = (_res: MatchPredictionResponse) => {
    // Refresh history
    api.getHistory().then(setHistory).catch(console.error);
  };

  const handleLoadMatch = (req: MatchPredictionRequest) => {
    setInitialMatchData(req);
    setActiveTab('predictor');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLoadSampleMatch = () => {
    if (metadata?.sample_match) {
      setInitialMatchData(metadata.sample_match);
    } else {
      setInitialMatchData({
        batting_team: 'Royal Challengers Bengaluru',
        bowling_team: 'Chennai Super Kings',
        city: 'Bengaluru',
        target_runs: 185,
        current_score: 110,
        balls_left: 42,
        wickets_left: 7,
      });
    }
    setActiveTab('predictor');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#080E1E] text-slate-100 flex flex-col bg-pitch-mesh selection:bg-emerald-500 selection:text-slate-950">
      {/* Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        health={health}
      />

      {/* Backend Disconnection Notice Banner */}
      {backendError && (
        <div className="bg-amber-950/80 border-b border-amber-800/80 text-amber-200 px-4 py-2.5 text-xs">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
              <span>{backendError}</span>
            </div>
            <button
              onClick={loadInitialData}
              className="flex items-center space-x-1 underline hover:text-white ml-2 text-xs"
            >
              <RefreshCw className="w-3 h-3" />
              <span>Retry</span>
            </button>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'predictor' && (
          <PredictorPage
            metadata={metadata}
            initialData={initialMatchData}
            onPredictionSuccess={handlePredictionSuccess}
          />
        )}

        {activeTab === 'dashboard' && (
          <DashboardPage
            metadata={metadata}
            modelInfo={modelInfo}
            history={history}
            onNavigateToPredictor={() => {
              setActiveTab('predictor');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onSelectSampleMatch={handleLoadSampleMatch}
          />
        )}

        {activeTab === 'analytics' && (
          <AnalyticsPage modelInfo={modelInfo} />
        )}

        {activeTab === 'model-info' && (
          <ModelInfoPage modelInfo={modelInfo} />
        )}

        {activeTab === 'history' && (
          <HistoryPage
            history={history}
            onLoadMatch={handleLoadMatch}
            onClearHistory={() => setHistory([])}
          />
        )}
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
};

export default App;
