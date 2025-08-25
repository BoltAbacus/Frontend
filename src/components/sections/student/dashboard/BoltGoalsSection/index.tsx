import { FC } from 'react';

export interface BoltGoalsSectionProps {
  sessionsCompleted: number;
  totalSessions: number;
}

const BoltGoalsSection: FC<BoltGoalsSectionProps> = ({ sessionsCompleted, totalSessions }) => {
  const goals = [
    { id: 1, text: 'Complete 5 sessions today', completed: sessionsCompleted >= 5, icon: '🎯' },
    { id: 2, text: 'Earn 100 XP', completed: false, icon: '⭐' },
    { id: 3, text: 'Maintain 7-day streak', completed: false, icon: '🔥' },
  ];
  
  return (
    <div className="h-full">
      <h3 className="text-xl font-bold text-white mb-4 flex items-center">
        <span className="mr-2">⚡</span>
        Bolt Goals
      </h3>
      
      <div className="space-y-3 mb-4">
        {goals.map((goal) => (
          <div 
            key={goal.id}
            className={`flex items-center space-x-3 p-3 rounded-xl transition-all duration-300 ${
              goal.completed 
                ? 'bg-green-500/20 border border-green-400/30' 
                : 'bg-[#080808]/80 hover:bg-[#191919] border border-gold/30'
            }`}
          >
            <span className="text-lg">{goal.icon}</span>
            <span className={`flex-1 text-sm ${
              goal.completed ? 'text-green-300' : 'text-white'
            }`}>
              {goal.text}
            </span>
            <div className={`w-4 h-4 rounded-full ${
              goal.completed ? 'bg-green-500' : 'bg-gray-600'
            }`}>
              {goal.completed && (
                <div className="w-full h-full flex items-center justify-center">
                  <span className="text-white text-xs">✓</span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
      
      <div className="text-center">
        <div className="text-sm text-gray-300 mb-2">
          {goals.filter(g => g.completed).length} of {goals.length} goals completed
        </div>
        <div className="w-full bg-[#1a1a1a] rounded-full h-2">
          <div 
            className="bg-gradient-to-r from-green-400 to-blue-500 h-full rounded-full transition-all duration-1000"
            style={{ width: `${(goals.filter(g => g.completed).length / goals.length) * 100}%` }}
          ></div>
        </div>
      </div>
    </div>
  );
};

export default BoltGoalsSection; 