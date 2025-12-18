
import React from 'react';
import { AnalysisResult } from '../types';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, ResponsiveContainer } from 'recharts';

interface ResultDashboardProps {
  data: AnalysisResult;
}

const ResultDashboard: React.FC<ResultDashboardProps> = ({ data }) => {
  // Ensure we have metrics to map, otherwise provide an empty array
  const metrics = data?.health?.metrics || [];
  const chartData = metrics.map(m => ({
    subject: m.name,
    A: typeof m.value === 'number' ? m.value : (m.status === 'Normal' ? 80 : m.status === 'Warning' ? 50 : 30),
    fullMark: 100,
  }));

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Normal': return 'text-emerald-600';
      case 'Warning': return 'text-amber-500';
      case 'Critical': return 'text-red-600';
      default: return 'text-slate-600';
    }
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'High': return 'bg-red-100 text-red-700';
      case 'Medium': return 'bg-amber-100 text-amber-700';
      case 'Low': return 'bg-blue-100 text-blue-700';
      default: return 'bg-slate-100 text-slate-700';
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      {/* Overview Section */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-slate-800">종합 건강 점수</h2>
            <span className="text-4xl font-black text-emerald-600">{data?.health?.score || 0}<span className="text-lg text-slate-400">/100</span></span>
          </div>
          <p className="text-slate-600 leading-relaxed mb-6 italic">"{data?.health?.summary || '분석 결과를 불러올 수 없습니다.'}"</p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="80%" data={chartData}>
                <PolarGrid stroke="#e2e8f0" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 12 }} />
                <Radar name="건강 지표" dataKey="A" stroke="#10b981" fill="#10b981" fillOpacity={0.5} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 flex flex-col">
          <h2 className="text-xl font-bold text-slate-800 mb-6">보험 보장 최적도</h2>
          <div className="flex items-center gap-6 mb-8">
            <div className="relative w-24 h-24">
               <svg className="w-full h-full" viewBox="0 0 100 100">
                  <circle className="text-slate-100" strokeWidth="10" stroke="currentColor" fill="transparent" r="40" cx="50" cy="50" />
                  <circle 
                    className="text-blue-600" 
                    strokeWidth="10" 
                    strokeDasharray={2 * Math.PI * 40}
                    strokeDashoffset={2 * Math.PI * 40 * (1 - (data?.insurance?.currentCoverageScore || 0) / 100)}
                    strokeLinecap="round" 
                    stroke="currentColor" 
                    fill="transparent" 
                    r="40" cx="50" cy="50" 
                    style={{ transform: 'rotate(-90deg)', transformOrigin: '50% 50%' }}
                  />
               </svg>
               <div className="absolute inset-0 flex items-center justify-center font-bold text-xl text-blue-700">
                 {data?.insurance?.currentCoverageScore || 0}%
               </div>
            </div>
            <div>
              <p className="text-slate-600 font-medium mb-1">보험 총평</p>
              <p className="text-sm text-slate-500 leading-snug">{data?.insurance?.summary || '데이터가 부족합니다.'}</p>
            </div>
          </div>
          <div className="flex-1">
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4">주요 미보장 항목</h3>
            <div className="flex flex-wrap gap-2">
              {(data?.insurance?.missingCoverages || []).map((item, idx) => (
                <span key={idx} className="px-3 py-1 bg-red-50 text-red-600 rounded-full text-xs font-semibold border border-red-100">
                  <i className="fas fa-exclamation-circle mr-1"></i> {item}
                </span>
              ))}
              {(data?.insurance?.missingCoverages || []).length === 0 && (
                <span className="text-xs text-slate-400">발견된 미보장 항목이 없습니다.</span>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Detailed Analysis */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Health Details */}
        <div className="space-y-6">
          <div className="bg-emerald-50 p-6 rounded-3xl border border-emerald-100">
            <h3 className="text-lg font-bold text-emerald-800 mb-4 flex items-center gap-2">
              <i className="fas fa-heartbeat"></i> 10년 건강 예측 및 주의사항
            </h3>
            <ul className="space-y-3">
              {(data?.health?.predictions || []).map((p, i) => (
                <li key={i} className="flex gap-3 text-emerald-900 text-sm">
                  <span className="text-emerald-400 mt-1">•</span>
                  <span>{p}</span>
                </li>
              ))}
            </ul>
            <div className="mt-6 pt-6 border-t border-emerald-200">
               <h4 className="text-sm font-bold text-emerald-800 mb-3">건강 관리 제언</h4>
               <div className="grid grid-cols-1 gap-2">
                 {(data?.health?.precautions || []).map((item, i) => (
                   <div key={i} className="bg-white p-3 rounded-xl text-xs text-emerald-700 shadow-sm border border-emerald-100">
                     {item}
                   </div>
                 ))}
               </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
            <h3 className="text-lg font-bold text-slate-800 mb-4">검진 지표 상세</h3>
            <div className="space-y-4">
              {(data?.health?.metrics || []).map((m, i) => (
                <div key={i} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
                  <div>
                    <h4 className="text-sm font-bold text-slate-700">{m.name}</h4>
                    <p className="text-xs text-slate-500">{m.description}</p>
                  </div>
                  <div className="text-right">
                    <span className="block font-bold text-slate-800">{m.value}</span>
                    <span className={`text-[10px] font-black uppercase ${getStatusColor(m.status)}`}>{m.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Insurance Details */}
        <div className="space-y-6">
          <div className="bg-blue-50 p-6 rounded-3xl border border-blue-100">
            <h3 className="text-lg font-bold text-blue-800 mb-4 flex items-center gap-2">
              <i className="fas fa-shield-alt"></i> 부족한 보장 분석 & 추천
            </h3>
            <div className="space-y-4">
              {(data?.insurance?.gaps || []).map((gap, i) => (
                <div key={i} className="bg-white p-4 rounded-2xl shadow-sm border border-blue-100">
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-bold text-slate-800">{gap.category}</h4>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${getPriorityBadge(gap.priority)}`}>
                      {gap.priority} Priority
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mb-2">현재 상태: {gap.currentStatus}</p>
                  <p className="text-sm text-blue-700 font-medium">💡 제안: {gap.recommendation}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
            <h3 className="text-lg font-bold text-slate-800 mb-4">보험 리모델링 액션 플랜</h3>
            <div className="space-y-3">
              {(data?.insurance?.recommendations || []).map((rec, i) => (
                <div key={i} className="flex items-start gap-3 p-4 bg-slate-50 rounded-2xl">
                  <span className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-bold shrink-0">
                    {i + 1}
                  </span>
                  <p className="text-sm text-slate-700 leading-relaxed">{rec}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Footer disclaimer */}
      <footer className="bg-slate-800 p-8 rounded-3xl text-center text-slate-300">
        <p className="text-sm mb-2 font-medium">위 결과는 AI 분석에 기반한 참고 자료이며, 법적 효력을 가지지 않습니다.</p>
        <p className="text-xs opacity-60">정확한 의학적 소견은 전문의와 상담하시고, 보험 가입 전 해당 약관을 반드시 확인하시기 바랍니다.</p>
        <button 
          onClick={() => window.location.reload()}
          className="mt-6 px-6 py-2 bg-slate-700 hover:bg-slate-600 rounded-full text-sm font-bold transition-all"
        >
          새로운 리포트 분석하기
        </button>
      </footer>
    </div>
  );
};

export default ResultDashboard;
