import React, { useState, useEffect } from 'react';
import { useAuthStore } from '@store/authStore';
import customAxios from '@helpers/axios';
import { GET_PVP_LEADERBOARD_ENDPOINT } from '@constants/routes';

interface LeaderboardPlayer {
  rank: number;
  user_id: number;
  name: string;
  experience_points: number;
  level: number;
}

interface LeaderboardData {
  leaderboard: LeaderboardPlayer[];
  total_players: number;
}

const StudentLeaderboardPage = () => {
  const { user, authToken } = useAuthStore();
  const [leaderboardData, setLeaderboardData] = useState<LeaderboardData | null>(null);
  const [currentUserRank, setCurrentUserRank] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const fetchLeaderboard = async () => {
    try {
      setIsLoading(true);
      const response = await customAxios.post(GET_PVP_LEADERBOARD_ENDPOINT, {}, {
        headers: {
          'AUTH-TOKEN': authToken
        }
      });
      
      if (response.data.success) {
        const data = response.data.data;
        setLeaderboardData(data);
        
        // Find current user's rank
        const userRank = data.leaderboard.find((player: LeaderboardPlayer) => player.user_id === user?.userId);
        setCurrentUserRank(userRank ? userRank.rank : null);
      }
    } catch (err) {
      console.error('Error fetching leaderboard:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const getNextRankPoints = () => {
    if (!currentUserRank || currentUserRank === 1) return 0;
    const currentPlayer = leaderboardData?.leaderboard.find(p => p.user_id === user?.userId);
    if (!currentPlayer) return 0;
    
    const nextRankPlayer = leaderboardData?.leaderboard.find(p => p.rank === currentUserRank - 1);
    if (!nextRankPlayer) return 0;
    
    return nextRankPlayer.experience_points - currentPlayer.experience_points;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center space-x-3 mb-4">
            <span className="text-4xl">🏆</span>
            <h1 className="text-4xl font-black text-white">Lightning Leaderboard</h1>
          </div>
          <p className="text-yellow-200 text-xl font-semibold">
            Compete with other students and climb the rankings!
          </p>
          <h2 className="text-2xl font-bold text-white mt-4">Global Leaderboard</h2>
          
          {/* Period Filters - Keep these */}
          <div className="mt-6">
            <span className="text-sm text-gray-300 mr-4">Period:</span>
            <div className="inline-flex space-x-2">
              {['Daily', 'Weekly', 'Monthly', 'All Time'].map((period) => (
                <button
                  key={period}
                  className={`px-4 py-2 rounded-lg font-semibold transition-all duration-300 ${
                    period === 'All Time'
                      ? 'bg-yellow-400 text-black'
                      : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                  }`}
                >
                  {period}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Leaderboard */}
          <div className="lg:col-span-2">
            <div className="bg-gradient-to-r from-purple-600/40 via-pink-600/40 to-orange-600/40 backdrop-blur-xl rounded-3xl border-2 border-yellow-400/50 overflow-hidden shadow-2xl">
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-2xl font-bold text-white flex items-center">
                    <span className="text-yellow-400 mr-2">⚡</span>
                    Top Students
                  </h3>
                  <button
                    onClick={fetchLeaderboard}
                    className="px-4 py-2 bg-gradient-to-r from-yellow-400 to-orange-400 text-black font-bold rounded-full hover:from-yellow-300 hover:to-orange-300 transition-all duration-300"
                  >
                    🔄 Refresh
                  </button>
                </div>

                {isLoading ? (
                  <div className="text-center py-8">
                    <div className="text-yellow-200 text-lg">Loading leaderboard...</div>
                  </div>
                ) : leaderboardData && leaderboardData.leaderboard.length > 0 ? (
                  <div className="space-y-3">
                    {leaderboardData.leaderboard.map((player, index) => (
                      <div 
                        key={player.user_id}
                        className={`flex items-center justify-between p-4 rounded-2xl transition-all duration-300 ${
                          player.user_id === user?.userId 
                            ? 'bg-gradient-to-r from-blue-500/30 to-purple-500/30 border-2 border-blue-400/50 shadow-lg' 
                            : 'bg-white/10 hover:bg-white/20'
                        }`}
                      >
                        {/* Rank */}
                        <div className="flex items-center space-x-4">
                          <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg ${
                            index === 0 ? 'bg-gradient-to-r from-yellow-400 to-yellow-600 text-black' :
                            index === 1 ? 'bg-gradient-to-r from-gray-300 to-gray-500 text-black' :
                            index === 2 ? 'bg-gradient-to-r from-amber-600 to-amber-800 text-white' :
                            'bg-gradient-to-r from-purple-500 to-purple-700 text-white'
                          }`}>
                            {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `#${player.rank}`}
                          </div>
                          
                          {/* Player Info */}
                          <div>
                            <p className={`font-bold text-lg ${
                              player.user_id === user?.userId ? 'text-blue-300' : 'text-white'
                            }`}>
                              {player.name}
                              {player.user_id === user?.userId && ' (You)'}
                            </p>
                            <p className="text-gray-300 text-sm">Level {player.level}</p>
                          </div>
                        </div>
                        
                        {/* Experience Points */}
                        <div className="text-right">
                          <p className="text-yellow-300 font-bold text-xl">{player.experience_points} XP</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <div className="text-yellow-200 text-lg">🚧 No players yet! 🚧</div>
                    <div className="text-yellow-200/70 text-sm mt-2">Start playing PVP battles to see your ranking!</div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Sidebar */}
          <div className="space-y-6">
            {/* Your Ranking */}
            <div className="bg-gradient-to-r from-blue-600/40 to-purple-600/40 backdrop-blur-xl rounded-3xl border-2 border-blue-400/50 p-6">
              <h3 className="text-xl font-bold text-white mb-4">Your Ranking</h3>
              
              {currentUserRank ? (
                <>
                  <div className="text-center mb-4">
                    <div className="text-6xl font-black text-yellow-400 mb-2">#{currentUserRank}</div>
                    <div className="text-white text-lg">{currentUserRank === 1 ? '1st Place' : 
                      currentUserRank === 2 ? '2nd Place' : 
                      currentUserRank === 3 ? '3rd Place' : 
                      `${currentUserRank}th Place`}</div>
                    <div className="text-gray-300 text-sm">Out of {leaderboardData?.total_players || 0} players</div>
                  </div>
                  
                  {currentUserRank > 1 && (
                    <div className="text-center">
                      <div className="text-yellow-400 font-bold text-lg">Next Rank</div>
                      <div className="text-yellow-400 font-bold text-2xl">{getNextRankPoints()} pts needed</div>
                    </div>
                  )}
                </>
              ) : (
                <div className="text-center">
                  <div className="text-yellow-400 font-bold text-lg mb-2">Start Playing!</div>
                  <div className="text-gray-300 text-sm">Try PVP battles to earn XP and get ranked</div>
                </div>
              )}
            </div>

            {/* Community Stats */}
            <div className="bg-gradient-to-r from-green-600/40 to-emerald-600/40 backdrop-blur-xl rounded-3xl border-2 border-green-400/50 p-6">
              <h3 className="text-xl font-bold text-white mb-4">Community Stats</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center">
                  <div className="text-yellow-400 font-bold text-2xl">{leaderboardData?.total_players || 0}</div>
                  <div className="text-gray-300 text-sm">Active Players</div>
                </div>
                <div className="text-center">
                  <div className="text-yellow-400 font-bold text-2xl">25</div>
                  <div className="text-gray-300 text-sm">Countries</div>
                </div>
                <div className="text-center">
                  <div className="text-yellow-400 font-bold text-2xl">1,247</div>
                  <div className="text-gray-300 text-sm">Problems Solved Today</div>
                </div>
                <div className="text-center">
                  <div className="text-yellow-400 font-bold text-2xl">89.3%</div>
                  <div className="text-gray-300 text-sm">Average Accuracy</div>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-gradient-to-r from-orange-600/40 to-red-600/40 backdrop-blur-xl rounded-3xl border-2 border-orange-400/50 p-6">
              <h3 className="text-xl font-bold text-white mb-4">Quick Actions</h3>
              <div className="space-y-3">
                <button className="w-full px-4 py-3 bg-gradient-to-r from-yellow-400 to-orange-400 text-black font-bold rounded-xl hover:from-yellow-300 hover:to-orange-300 transition-all duration-300">
                  Practice to Earn XP
                </button>
                <button className="w-full px-4 py-3 bg-gradient-to-r from-purple-400 to-pink-400 text-white font-bold rounded-xl hover:from-purple-300 hover:to-pink-300 transition-all duration-300">
                  Share Progress (PDF)
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentLeaderboardPage; 