import React from 'react';
import { TrendingUp, CheckCircle, Clock, AlertCircle } from 'lucide-react';

const ProgressBar = ({ stats }) => {
  const { totalTasks, completedTasks, progressPercentage } = stats;

  const getProgressColor = (percentage) => {
    if (percentage >= 80) return 'var(--success)';
    if (percentage >= 60) return 'var(--accent-primary)';
    if (percentage >= 40) return 'var(--warning)';
    return 'var(--error)';
  };

  const getProgressText = (percentage) => {
    if (percentage >= 80) return 'Excellent progress!';
    if (percentage >= 60) return 'Good progress!';
    if (percentage >= 40) return 'Keep going!';
    return 'Let\'s get started!';
  };

  return (
    <div className="card p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold form-label">Task Progress</h3>
        <TrendingUp className="h-5 w-5" style={{ color: 'var(--accent-primary)' }} />
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium form-label">Overall Progress</span>
          <span className="text-lg font-bold" style={{ color: 'var(--accent-primary)' }}>{progressPercentage}%</span>
        </div>

        <div className="progress-bar w-full rounded-full h-3">
          <div
            className="progress-fill h-3 rounded-full transition-all duration-500"
            style={{ 
              width: `${progressPercentage}%`,
              backgroundColor: getProgressColor(progressPercentage)
            }}
          ></div>
        </div>

        <p className="text-sm text-center form-label">
          {getProgressText(progressPercentage)}
        </p>

        <div className="grid grid-cols-3 gap-4 pt-4 border-t" style={{ borderColor: 'var(--border-primary)' }}>
          <div className="text-center">
            <div className="flex items-center justify-center mb-2">
              <CheckCircle className="h-5 w-5" style={{ color: 'var(--success)' }} />
            </div>
            <div className="text-2xl font-bold" style={{ color: 'var(--success)' }}>{completedTasks}</div>
            <div className="text-xs form-label">Completed</div>
          </div>

          <div className="text-center">
            <div className="flex items-center justify-center mb-2">
              <Clock className="h-5 w-5" style={{ color: 'var(--warning)' }} />
            </div>
            <div className="text-2xl font-bold" style={{ color: 'var(--warning)' }}>
              {totalTasks - completedTasks}
            </div>
            <div className="text-xs form-label">Remaining</div>
          </div>

          <div className="text-center">
            <div className="flex items-center justify-center mb-2">
              <AlertCircle className="h-5 w-5" style={{ color: 'var(--accent-primary)' }} />
            </div>
            <div className="text-2xl font-bold" style={{ color: 'var(--accent-primary)' }}>{totalTasks}</div>
            <div className="text-xs form-label">Total</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProgressBar; 