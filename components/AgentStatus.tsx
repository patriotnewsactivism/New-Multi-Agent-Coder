import React from 'react';
import LoadingSpinner from './LoadingSpinner';

interface AgentStatusProps {
  currentStage: number;
  statusText: string;
}

const stages = ['Plan', 'Code', 'Review', 'Refine'];

const AgentStatus: React.FC<AgentStatusProps> = ({ currentStage, statusText }) => {
  return (
    <div className="my-6 p-4 bg-slate-800 border border-slate-700 rounded-lg">
      <div className="flex items-center justify-between mb-4">
        {stages.map((stage, index) => {
          const stageNumber = index + 1;
          const isCompleted = currentStage > stageNumber;
          const isActive = currentStage === stageNumber;
          
          return (
            <React.Fragment key={stage}>
              <div className="flex items-center gap-2">
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold
                    ${isCompleted ? 'bg-emerald-500 text-white' : ''}
                    ${isActive ? 'bg-cyan-500 text-white' : ''}
                    ${!isCompleted && !isActive ? 'bg-slate-700 text-slate-400' : ''}
                  `}
                >
                  {isCompleted ? (
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5"/></svg>
                  ) : (
                    stageNumber
                  )}
                </div>
                <span className={`text-sm ${isActive ? 'text-cyan-400 font-semibold' : 'text-slate-400'}`}>
                  {stage}
                </span>
              </div>
              {index < stages.length - 1 && (
                <div className={`flex-1 h-0.5 mx-4 
                  ${currentStage > stageNumber ? 'bg-emerald-500' : 'bg-slate-700'}
                `}/>
              )}
            </React.Fragment>
          );
        })}
      </div>
      <div className="flex items-center justify-center gap-3 mt-6 pt-4 border-t border-slate-700/50 text-slate-400">
        <LoadingSpinner />
        <p>{statusText}</p>
      </div>
    </div>
  );
};

export default AgentStatus;
