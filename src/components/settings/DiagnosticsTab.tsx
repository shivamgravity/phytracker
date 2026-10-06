import { useState, useEffect } from 'react';
import { Database, RefreshCw, AlertTriangle, CheckCircle2, Info, Cpu } from 'lucide-react';
import { SessionRepo } from '../../data/sessionRepository';
import { FeedbackRepo } from '../../data/feedbackRepository';
import { useModelStatus } from '../../hooks/useModelStatus';

export function DiagnosticsTab() {
  const [loading, setLoading] = useState(true);
  const [metrics, setMetrics] = useState({
    totalSessions: 0,
    totalAutoAssigned: 0,
    totalInterventions: 0,
    totalCorrections: 0,
    interventionRate: 0,
    correctionRate: 0,
  });

  const modelStatus = useModelStatus();
  const [dbSize, setDbSize] = useState('Calculating...');
  
  useEffect(() => {
    async function loadMetrics() {
      const allSessions = await SessionRepo.getAll();
      const allFeedback = await FeedbackRepo.getAll();

      const completedSessions = allSessions.filter(s => s.endTime !== null);
      const totalSessions = completedSessions.length;
      
      const completedSessionIds = new Set(completedSessions.map(s => s.id));
      const validFeedback = allFeedback.filter(f => completedSessionIds.has(f.sessionId));
      
      const correctedSessionIds = new Set(validFeedback.map(f => f.sessionId));
      
      let totalInterventions = 0;
      let totalAutoAssigned = 0;

      for (const s of completedSessions) {
         const wasCorrected = correctedSessionIds.has(s.id);
         const neededReview = s.classificationStatus === 'needs_review' || 
                              s.classificationStatus === 'unclassified' || 
                              s.classificationStatus === 'matches_archived';
         
         if (wasCorrected || neededReview) {
             totalInterventions++;
         } else {
             totalAutoAssigned++;
         }
      }
      
      const manualCorrections = validFeedback.filter(f => f.previousProjectId !== null).length;
      
      let attemptedAutoAssignments = 0;
      for (const s of completedSessions) {
          const hasFeedback = validFeedback.find(f => f.sessionId === s.id);
          if (hasFeedback) {
              if (hasFeedback.previousProjectId !== null) attemptedAutoAssignments++;
          } else {
              if (s.classificationStatus === 'assigned') attemptedAutoAssignments++;
          }
      }

      setMetrics({
        totalSessions,
        totalAutoAssigned: attemptedAutoAssignments,
        totalInterventions,
        totalCorrections: manualCorrections,
        interventionRate: totalSessions > 0 ? (totalInterventions / totalSessions) * 100 : 0,
        correctionRate: attemptedAutoAssignments > 0 ? (manualCorrections / attemptedAutoAssignments) * 100 : 0,
      });

      setTimeout(() => {
         const estBytes = (allSessions.length * 250) + (allFeedback.length * 150);
         const kb = Math.max(12, Math.round(estBytes / 1024));
         setDbSize(`~${kb} KB`);
      }, 500);

      setLoading(false);
    }
    loadMetrics();
  }, []);

  const getStatusTag = (rate: number, totalCount: number, thresholds: { excellent: number, good: number }) => {
    if (totalCount < 5) return { label: 'Not enough data', color: 'text-content-muted bg-slate-600 dark:bg-slate-400/10 border-slate-600 dark:border-slate-400/20' };
    if (rate <= thresholds.excellent) return { label: 'Excellent', color: 'text-emerald-700 dark:text-emerald-400 bg-emerald-400/10 border-emerald-300 dark:border-emerald-400/20' };
    if (rate <= thresholds.good) return { label: 'Good', color: 'text-amber-700 dark:text-amber-400 bg-amber-400/10 border-amber-300 dark:border-amber-400/20' };
    return { label: 'Needs Training', color: 'text-rose-700 dark:text-rose-400 bg-rose-400/10 border-rose-300 dark:border-rose-400/20' };
  };

  const hasInterventionData = metrics.totalSessions >= 5;
  const hasCorrectionData = metrics.totalAutoAssigned >= 5;

  const interventionStatus = getStatusTag(metrics.interventionRate, metrics.totalSessions, { excellent: 15, good: 30 });
  const correctionStatus = getStatusTag(metrics.correctionRate, metrics.totalAutoAssigned, { excellent: 5, good: 15 });

  if (loading) {
    return <div className="p-8 text-content-muted animate-pulse">Loading system diagnostics...</div>;
  }

  const getModelStatusLabel = () => {
    switch(modelStatus) {
      case 'ready': return 'Ready (Active)';
      case 'loading': return 'Loading Weights...';
      case 'error': return 'Error Loading';
      default: return 'Idle';
    }
  };

  return (
    <div className="flex flex-col gap-8 animate-in fade-in duration-300 max-w-3xl">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-surface-app border border-border-panel rounded-xl p-5 flex items-center gap-4">
          <div className="p-3 bg-indigo-500/10 text-indigo-500 rounded-lg">
            <Database size={24} />
          </div>
          <div>
            <h3 className="text-sm font-medium text-content-muted uppercase tracking-wider">Local DB Size</h3>
            <p className="text-2xl font-light text-content-main mt-1">{dbSize}</p>
          </div>
        </div>

        <div className="bg-surface-app border border-border-panel rounded-xl p-5 flex items-center gap-4">
          <div className="p-3 bg-emerald-500/10 text-emerald-500 rounded-lg">
            <RefreshCw size={24} />
          </div>
          <div>
            <h3 className="text-sm font-medium text-content-muted uppercase tracking-wider">Sync Status</h3>
            <p className="text-2xl font-light text-content-main mt-1">Local Only</p>
          </div>
        </div>

        <div className="bg-surface-app border border-border-panel rounded-xl p-5 flex items-center gap-4">
          <div className="p-3 bg-purple-500/10 text-purple-500 rounded-lg">
            <Cpu size={24} />
          </div>
          <div>
            <h3 className="text-sm font-medium text-content-muted uppercase tracking-wider">ML Model</h3>
            <p className="text-xl font-light text-content-main mt-1">{getModelStatusLabel()}</p>
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-lg font-medium text-content-main mb-4">AI Model Health</h3>
        <div className="flex flex-wrap gap-6">
          <div className="flex-1 min-w-[280px] bg-surface-app border border-border-panel rounded-2xl p-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10">
               <AlertTriangle size={64} />
            </div>
            <h2 className="text-sm font-medium text-content-muted mb-2 uppercase tracking-wider flex items-center justify-between">
              Intervention Rate
            </h2>
            <div className="flex items-center gap-4 mb-4 h-[60px]">
              {hasInterventionData ? (
                <>
                  <span className="text-5xl font-light text-content-main">{metrics.interventionRate.toFixed(1)}%</span>
                  <span className={`px-2.5 py-1 text-xs font-semibold rounded-full border ${interventionStatus.color}`}>
                    {interventionStatus.label}
                  </span>
                </>
              ) : (
                <span className="text-2xl font-light text-content-muted italic">Not enough data</span>
              )}
            </div>
            <p className="text-sm text-content-muted leading-relaxed mb-4">
              How often the AI requires your attention (Novel tasks, Ambiguous tasks, or manual corrections). Lower is better.
            </p>
            <div className="text-xs font-mono text-slate-400 dark:text-slate-600 bg-surface-panel p-3 rounded-lg border border-border-panel">
              {metrics.totalInterventions} interventions / {metrics.totalSessions} total sessions
            </div>
          </div>

          <div className="flex-1 min-w-[280px] bg-surface-app border border-border-panel rounded-2xl p-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10">
               <CheckCircle2 size={64} />
            </div>
            <h2 className="text-sm font-medium text-content-muted mb-2 uppercase tracking-wider flex items-center justify-between">
              Correction Rate
            </h2>
            <div className="flex items-center gap-4 mb-4 h-[60px]">
              {hasCorrectionData ? (
                <>
                  <span className="text-5xl font-light text-content-main">{metrics.correctionRate.toFixed(1)}%</span>
                  <span className={`px-2.5 py-1 text-xs font-semibold rounded-full border ${correctionStatus.color}`}>
                    {correctionStatus.label}
                  </span>
                </>
              ) : (
                <span className="text-2xl font-light text-content-muted italic">Not enough data</span>
              )}
            </div>
            <p className="text-sm text-content-muted leading-relaxed mb-4">
              When the AI confidently auto-assigns a task, how often do you have to manually fix it? Lower is better.
            </p>
            <div className="text-xs font-mono text-slate-400 dark:text-slate-600 bg-surface-panel p-3 rounded-lg border border-border-panel">
              {metrics.totalCorrections} corrections / {metrics.totalAutoAssigned} confident assignments
            </div>
          </div>
        </div>
      </div>

      <div className="bg-indigo-50 dark:bg-indigo-950/20 border border-indigo-300 dark:border-indigo-900/30 rounded-xl p-5 flex items-start gap-4">
          <Info className="text-indigo-700 dark:text-indigo-400 shrink-0 mt-0.5" size={20} />
          <div>
              <h3 className="text-indigo-700 dark:text-indigo-300 font-medium mb-1">How this helps</h3>
              <p className="text-sm text-indigo-700 dark:text-indigo-200/70 leading-relaxed">
                  Every time you correct the AI, it is logged in the local database. In the future, the machine learning model will use these correction logs to dynamically adapt its vocabulary weightings to your personal work style, making the AI smarter over time.
              </p>
          </div>
      </div>

    </div>
  );
}
