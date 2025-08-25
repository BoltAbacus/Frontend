import { FC } from 'react';

export interface SessionsBarProps {
  sessionsCompleted: number;
  totalSessions: number;
}

const SessionsBar: FC<SessionsBarProps> = ({ sessionsCompleted, totalSessions }) => {
  const percentage = Math.min((sessionsCompleted / totalSessions) * 100, 100);
  
  return (
    <div className="h-full">
      <h3 className="text-xl font-bold text-white mb-4 flex items-center">
        <span className="mr-2">📊</span>
        Session Progress
      </h3>
      
      <div className="text-center mb-4">
        <div className="text-3xl font-bold text-yellow-400 mb-1">
          {sessionsCompleted}/{totalSessions}
        </div>
        <div className="text-sm text-gray-300">Sessions Completed</div>
      </div>
      
      {/* Progress Bar */}
      <div className="w-full bg-[#1a1a1a] rounded-full h-3 mb-4 overflow-hidden">
        <div 
          className="bg-gradient-to-r from-blue-400 to-purple-500 h-full rounded-full transition-all duration-1000 ease-out"
          style={{ width: `${percentage}%` }}
        ></div>
      </div>
      
      <div className="text-center">
        <div className="text-sm text-gray-300">
          {Math.round(percentage)}% Complete
        </div>
        {sessionsCompleted >= totalSessions && (
          <div className="text-green-400 text-sm font-semibold mt-1">
            🎉 Daily Goal Achieved!
          </div>
        )}
      </div>
    </div>
  );
};

export default SessionsBar; 