import { FC } from 'react';

export interface AchievementsSectionProps {}

const AchievementsSection: FC<AchievementsSectionProps> = () => {
  const achievements = [
    {
      id: 1,
      title: 'First Steps',
      description: 'Complete your first practice session',
      icon: '👣',
      unlocked: true,
      progress: 100
    },
    {
      id: 2,
      title: 'Streak Master',
      description: 'Maintain a 7-day streak',
      icon: '🔥',
      unlocked: false,
      progress: 60
    },
    {
      id: 3,
      title: 'Speed Demon',
      description: 'Complete 10 questions in under 5 minutes',
      icon: '⚡',
      unlocked: false,
      progress: 30
    },
    {
      id: 4,
      title: 'Perfect Score',
      description: 'Get 100% accuracy in a session',
      icon: '🎯',
      unlocked: true,
      progress: 100
    }
  ];

  const unlockedCount = achievements.filter(a => a.unlocked).length;
  const totalCount = achievements.length;

  return (
    <div>
      <h2 className="text-3xl font-bold mb-8 flex items-center text-white">
        <span className="mr-3 text-3xl">🏆</span>
        Lightning Achievements
      </h2>
      
      {/* Achievement Progress */}
      <div className="mb-6 p-4 bg-gradient-to-r from-yellow-500/20 to-orange-500/20 rounded-xl border border-yellow-400/30">
        <div className="text-center">
          <div className="text-2xl font-bold text-yellow-400 mb-2">
            {unlockedCount}/{totalCount}
          </div>
          <div className="text-sm text-yellow-300">Achievements Unlocked</div>
          <div className="w-full bg-[#1a1a1a] rounded-full h-2 mt-3">
            <div 
              className="bg-gradient-to-r from-yellow-400 to-orange-400 h-full rounded-full transition-all duration-1000"
              style={{ width: `${(unlockedCount / totalCount) * 100}%` }}
            ></div>
          </div>
        </div>
      </div>
      
      {/* Achievements List */}
      <div className="space-y-4">
        {achievements.map((achievement) => (
          <div 
            key={achievement.id}
            className={`p-4 rounded-xl border transition-all duration-300 ${
              achievement.unlocked 
                ? 'bg-green-500/20 border-green-400/30' 
                : 'bg-[#080808]/80 border-gold/30'
            }`}
          >
            <div className="flex items-center space-x-4">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl ${
                achievement.unlocked 
                  ? 'bg-green-500/50 border border-green-400/50' 
                  : 'bg-[#080808]/80 border border-gold/50'
              }`}>
                {achievement.icon}
              </div>
              
              <div className="flex-1">
                <div className={`font-bold text-lg mb-1 ${
                  achievement.unlocked ? 'text-green-300' : 'text-white'
                }`}>
                  {achievement.title}
                </div>
                <div className="text-sm text-gray-300 mb-2">
                  {achievement.description}
                </div>
                
                {!achievement.unlocked && (
                  <div className="w-full bg-[#1a1a1a] rounded-full h-2">
                    <div 
                      className="bg-gradient-to-r from-yellow-400 to-orange-400 h-full rounded-full transition-all duration-1000"
                      style={{ width: `${achievement.progress}%` }}
                    ></div>
                  </div>
                )}
              </div>
              
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                achievement.unlocked 
                  ? 'bg-green-500 text-white' 
                  : 'bg-gray-600 text-gray-400'
              }`}>
                {achievement.unlocked ? '✓' : '?'}
              </div>
            </div>
          </div>
        ))}
      </div>
      
      {/* View More Button */}
      <div className="mt-6 text-center">
        <button className="px-6 py-3 bg-gradient-to-r from-yellow-400 to-orange-400 text-black font-bold rounded-xl hover:from-yellow-300 hover:to-orange-300 transition-all duration-300 shadow-lg hover:shadow-xl">
          View More
        </button>
      </div>
    </div>
  );
};

export default AchievementsSection; 