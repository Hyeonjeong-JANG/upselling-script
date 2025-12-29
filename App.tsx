import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import { 
  ExtractionResult, 
  SalesScript, 
  MarketTrend, 
  StorageState 
} from './types';
import { extractSalesIntelligence, generateUpsellScript } from './services/geminiService';
import { 
  uploadTo0GStorage, 
  getDAMarketTrends 
} from './services/ogLabsService';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('analyze');
  const [transcript, setTranscript] = useState('');
  const [extraction, setExtraction] = useState<ExtractionResult | null>(null);
  const [scripts, setScripts] = useState<SalesScript[]>([]);
  const [trends, setTrends] = useState<MarketTrend[]>([]);
  const [loading, setLoading] = useState(false);
  const [storageStatus, setStorageStatus] = useState<StorageState>(StorageState.IDLE);

  useEffect(() => {
    getDAMarketTrends().then(setTrends).catch(console.error);
  }, []);

  const handleProcess = async () => {
    if (!transcript.trim()) return;
    setLoading(true);
    setStorageStatus(StorageState.ENCRYPTING);
    
    try {
      const intel = await extractSalesIntelligence(transcript);
      setExtraction(intel);
      
      const newScript = await generateUpsellScript(intel);
      setScripts(prev => [newScript, ...prev]);
      
      setStorageStatus(StorageState.UPLOADING);
      await uploadTo0GStorage(transcript);
      setStorageStatus(StorageState.VERIFIED);
      
      setTimeout(() => setActiveTab('vault'), 1000);
    } catch (error) {
      console.error("Process error", error);
      setStorageStatus(StorageState.IDLE);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-slate-950 text-slate-100 font-sans">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      
      <main className="flex-1 ml-64 p-8 overflow-y-auto">
        <header className="mb-10">
          <h1 className="text-4xl font-black tracking-tight text-white mb-2">
            {activeTab === 'analyze' && 'Conversation Analysis'}
            {activeTab === 'vault' && 'Sales Strategy Vault'}
            {activeTab === 'inft' && 'Asset Intelligence'}
            {activeTab === 'da' && 'Network Monitor'}
          </h1>
          <p className="text-slate-400">0G Labs dAIOS & Gemini 3 Intelligence Layer</p>
        </header>

        {activeTab === 'analyze' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <section className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl">
              <h3 className="text-lg font-bold mb-4">Input Meeting Log</h3>
              <textarea
                className="w-full h-80 bg-slate-950 border border-slate-800 rounded-2xl p-4 text-slate-300 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all"
                placeholder="Paste sales meeting transcript here..."
                value={transcript}
                onChange={(e) => setTranscript(e.target.value)}
              />
              <button
                onClick={handleProcess}
                disabled={loading || !transcript.trim()}
                className="w-full mt-6 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-30 text-slate-950 font-black py-4 rounded-2xl transition-all shadow-lg"
              >
                {loading ? 'PROCESSING...' : 'ANALYZE TRANSCRIPT'}
              </button>
            </section>

            <section className="bg-slate-900 border border-slate-800 rounded-3xl p-6">
              <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                <i className="fa-solid fa-bolt text-emerald-500"></i> AI Extraction
              </h3>
              {extraction ? (
                <div className="space-y-6">
                  <div>
                    <h4 className="text-xs font-bold text-slate-500 uppercase mb-2">Pain Points</h4>
                    <div className="flex flex-wrap gap-2">
                      {extraction.painPoints.map((p, i) => (
                        <span key={i} className="px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full text-sm text-emerald-400">{String(p)}</span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-500 uppercase mb-2">Decision Criteria</h4>
                    <div className="flex flex-wrap gap-2">
                      {extraction.decisionCriteria.map((d, i) => (
                        <span key={i} className="px-3 py-1 bg-blue-500/10 border border-blue-500/20 rounded-full text-sm text-blue-400">{String(d)}</span>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="h-full flex items-center justify-center text-slate-700 italic">Awaiting input...</div>
              )}
            </section>
          </div>
        )}

        {activeTab === 'vault' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {scripts.map((s) => (
              <div key={s.id} className="bg-slate-900 border border-slate-800 p-6 rounded-3xl">
                <h3 className="text-xl font-bold mb-4 text-emerald-400">{s.title}</h3>
                <div className="space-y-4">
                  <p className="text-slate-300 italic">"{s.hook}"</p>
                  <p className="text-sm text-slate-400 leading-relaxed">{s.valueProp}</p>
                  <div className="pt-4 border-t border-slate-800">
                    <span className="text-[10px] font-bold text-emerald-500 bg-emerald-500/10 px-2 py-1 rounded">UPSELL: {s.upsellOpportunity}</span>
                  </div>
                </div>
              </div>
            ))}
            {scripts.length === 0 && <div className="col-span-2 text-center py-20 text-slate-600">No scripts generated yet.</div>}
          </div>
        )}

        {activeTab === 'da' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {trends.map((t, i) => (
              <div key={i} className="bg-slate-900 border border-slate-800 p-6 rounded-3xl">
                <div className="flex justify-between items-start mb-4">
                  <h4 className="font-bold">{t.topic}</h4>
                  <span className={`text-[10px] font-bold px-2 py-1 rounded ${t.sentiment === 'bullish' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'}`}>
                    {t.sentiment}
                  </span>
                </div>
                <p className="text-sm text-slate-400">{t.impact}</p>
              </div>
            ))}
          </div>
        )}

        <footer className="fixed bottom-6 left-72 right-8 bg-slate-900/90 backdrop-blur-md border border-slate-800 px-6 py-4 rounded-2xl flex justify-between items-center shadow-2xl">
          <div className="flex gap-6 text-[10px] font-bold uppercase tracking-widest text-slate-500">
            <span className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span> 0G DA ONLINE</span>
            <span>STORAGE STATUS: <span className="text-emerald-500">{String(storageStatus)}</span></span>
          </div>
          <div className="text-[10px] font-bold text-slate-500">v1.0.4-STABLE (REACT 18.2.0)</div>
        </footer>
      </main>
    </div>
  );
};

export default App;