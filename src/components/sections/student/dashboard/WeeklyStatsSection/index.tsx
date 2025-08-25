import { FC } from 'react';

export interface WeeklyStatsSectionProps {
  sessions: number;
  accuracy: number;
  timeSpent: string;
}

const WeeklyStatsSection: FC<WeeklyStatsSectionProps> = ({ sessions, accuracy, timeSpent }) => {
  const stats = [
    {
      id: 1,
      label: 'Sessions',
      value: sessions,
      icon: '📚',
      color: 'from-blue-400 to-purple-400'
    },
    {
      id: 2,
      label: 'Accuracy',
      value: `${accuracy}%`,
      icon: '🎯',
      color: 'from-green-400 to-emerald-400'
    },
    {
      id: 3,
      label: 'Time Spent',
      value: timeSpent,
      icon: '⏱️',
      color: 'from-yellow-400 to-orange-400'
    }
  ];

  return (
    <div>
      <h2 className="text-3xl font-bold mb-8 flex items-center text-white">
        <span className="mr-3 text-3xl">📊</span>
        Weekly Stats
      </h2>
      
      <div className="space-y-6">
        {stats.map((stat) => (
          <div key={stat.id} className="bg-[#080808]/80 hover:bg-[#191919] backdrop-blur-xl p-4 rounded-2xl border border-gold/40 ring-1 ring-white/5 shadow-xl transition-all duration-300 hover:border-gold hover:shadow-[0_0_30px_rgba(255,186,8,0.25)] group">
            <div className="flex items-center space-x-4">
              <div className={`w-12 h-12 bg-gradient-to-r ${stat.color} rounded-xl flex items-center justify-center text-2xl shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                {stat.icon}
              </div>
              
              <div className="flex-1">
                <div className="text-sm text-gray-400 font-medium mb-1">
                  {stat.label}
                </div>
                <div className="text-2xl font-bold text-white group-hover:text-yellow-300 transition-colors">
                  {stat.value}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
      
      {/* Weekly Progress Summary */}
      <div className="mt-6 p-4 bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-xl border border-purple-400/30">
        <div className="text-center">
          <div className="text-sm text-purple-300 mb-2">This Week's Progress</div>
          <div className="text-lg font-bold text-white">
            {sessions > 0 ? 'Great job! Keep it up!' : 'Start your learning journey!'}
          </div>
        </div>
      </div>
    </div>
  );
};

export default WeeklyStatsSection; 