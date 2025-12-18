
import React, { useState } from 'react';
import Uploader from './components/Uploader';
import ResultDashboard from './components/ResultDashboard';
import { analyzeReports } from './services/geminiService';
import { AnalysisResult, FileData } from './types';

const App: React.FC = () => {
  const [healthFiles, setHealthFiles] = useState<FileData[]>([]);
  const [insuranceFiles, setInsuranceFiles] = useState<FileData[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loadingStep, setLoadingStep] = useState(0);

  const loadingMessages = [
    "건강 리포트의 수치를 읽어오고 있습니다...",
    "혈압, 혈당 등 주요 지표를 분석 중입니다...",
    "보험 보장 범위를 꼼꼼하게 살피고 있습니다...",
    "현재 건강 상태와 보험 가입 현황을 비교 분석합니다...",
    "당신만을 위한 1:1 건강-보험 리모델링 제안을 작성 중입니다..."
  ];

  const handleStartAnalysis = async () => {
    if (healthFiles.length === 0 && insuranceFiles.length === 0) {
      alert("최소 하나의 리포트를 업로드해주세요.");
      return;
    }

    setIsAnalyzing(true);
    setError(null);
    
    // Smooth loading message transitions
    const loadingInterval = setInterval(() => {
      setLoadingStep(prev => (prev + 1) % loadingMessages.length);
    }, 3000);

    try {
      const analysis = await analyzeReports(healthFiles, insuranceFiles);
      setResult(analysis);
    } catch (err) {
      console.error(err);
      setError("분석 중 오류가 발생했습니다. 선명한 사진을 업로드하거나 다시 시도해주세요.");
    } finally {
      clearInterval(loadingInterval);
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen pb-20">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-100 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-tr from-blue-600 to-emerald-500 rounded-lg flex items-center justify-center text-white">
              <i className="fas fa-shield-heart"></i>
            </div>
            <h1 className="text-xl font-black text-slate-800 tracking-tight">MediGuard AI</h1>
          </div>
          {result && !isAnalyzing && (
            <button 
              onClick={() => { setResult(null); setHealthFiles([]); setInsuranceFiles([]); }}
              className="text-sm font-bold text-slate-500 hover:text-slate-800 transition-colors"
            >
              초기화
            </button>
          )}
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8">
        {!result && !isAnalyzing ? (
          <div className="space-y-12 py-8 animate-in slide-in-from-bottom-4 duration-700">
            {/* Hero */}
            <div className="text-center max-w-2xl mx-auto space-y-4">
              <h2 className="text-3xl md:text-5xl font-black text-slate-900 leading-tight">
                당신의 건강에 딱 맞는 <br/>
                <span className="text-blue-600">보험을 디자인하세요</span>
              </h2>
              <p className="text-slate-500 text-lg">
                건강검진 결과와 보험 리포트를 AI가 분석하여 <br className="hidden md:block"/>
                부족한 보장을 찾아내고 질병을 예측해드립니다.
              </p>
            </div>

            {/* Upload Area */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
              <Uploader 
                label="건강검진 리포트" 
                icon="fa-notes-medical" 
                type="health"
                files={healthFiles}
                onFilesSelected={setHealthFiles}
              />
              <Uploader 
                label="보험 분석 리포트" 
                icon="fa-file-invoice-dollar" 
                type="insurance"
                files={insuranceFiles}
                onFilesSelected={setInsuranceFiles}
              />
            </div>

            {error && (
              <div className="max-w-xl mx-auto bg-red-50 text-red-600 p-4 rounded-xl border border-red-100 text-center text-sm font-medium">
                <i className="fas fa-exclamation-triangle mr-2"></i> {error}
              </div>
            )}

            <div className="flex justify-center pt-8">
              <button
                onClick={handleStartAnalysis}
                disabled={healthFiles.length === 0 && insuranceFiles.length === 0}
                className="group relative px-12 py-5 bg-slate-900 hover:bg-black text-white rounded-2xl font-bold text-lg shadow-2xl shadow-slate-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed overflow-hidden"
              >
                <div className="relative z-10 flex items-center gap-3">
                  AI 종합 분석 시작하기
                  <i className="fas fa-arrow-right group-hover:translate-x-1 transition-transform"></i>
                </div>
                <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-emerald-500 opacity-0 group-hover:opacity-10 transition-opacity"></div>
              </button>
            </div>
          </div>
        ) : isAnalyzing ? (
          <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-8 animate-pulse">
            <div className="relative">
              <div className="w-24 h-24 border-4 border-slate-100 border-t-blue-600 rounded-full animate-spin"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <i className="fas fa-brain text-blue-600 text-2xl animate-bounce"></i>
              </div>
            </div>
            <div className="text-center space-y-2">
              <h3 className="text-2xl font-bold text-slate-800">분석 중...</h3>
              <p className="text-slate-500 text-lg transition-all duration-500 h-8">
                {loadingMessages[loadingStep]}
              </p>
            </div>
          </div>
        ) : (
          result && <ResultDashboard data={result} />
        )}
      </main>
    </div>
  );
};

export default App;
