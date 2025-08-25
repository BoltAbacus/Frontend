import { FC, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  AiOutlineTrophy, 
  AiOutlineClockCircle,
  AiOutlineFire,
  AiOutlinePlayCircle,
  AiOutlineCrown,
  AiOutlinePlus,
  AiOutlineEnter,
  AiOutlineUser,
  AiOutlineStar
} from 'react-icons/ai';

import { useAuthStore } from '@store/authStore';
import { useExperienceStore } from '@store/experienceStore';
import customAxios from '@helpers/axios';
import { 
  CREATE_PVP_ROOM_ENDPOINT, 
  JOIN_PVP_ROOM_ENDPOINT, 
  GET_USER_EXPERIENCE_ENDPOINT,
  GET_PVP_LEADERBOARD_ENDPOINT
} from '@constants/routes';

export interface PvPSectionProps {}

interface UserExperience {
  experience_points: number;
  level: number;
}

interface PVPRoom {
  room_id: string;
  creator: string;
  max_players: number;
  current_players: number;
  status: string;
  number_of_questions: number;
  time_per_question: number;
  created_at: string;
}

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

const PvPSection: FC = () => {
  const navigate = useNavigate();
  const { user, authToken } = useAuthStore();
  const { syncWithBackend } = useExperienceStore();
  
  const [activeTab, setActiveTab] = useState<'create' | 'join' | 'leaderboard'>('create');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [userExperience, setUserExperience] = useState<UserExperience>({ experience_points: 0, level: 1 });
  const [roomForm, setRoomForm] = useState({
    max_players: 2,
    number_of_questions: 10,
    time_per_question: 30,
    difficulty_level: 'medium',
    level_id: 1,
    class_id: 1,
    topic_id: 1
  });
  const [joinRoomCode, setJoinRoomCode] = useState('');
  const [availableRooms, setAvailableRooms] = useState<PVPRoom[]>([]);
  const [leaderboardData, setLeaderboardData] = useState<LeaderboardData | null>(null);
  const [currentUserRank, setCurrentUserRank] = useState<number | null>(null);

  // Sync experience data when component loads
  useEffect(() => {
    syncWithBackend();
    fetchUserExperience();
    fetchLeaderboard();
  }, [syncWithBackend]);

  const fetchUserExperience = async () => {
    try {
      const response = await customAxios.post(GET_USER_EXPERIENCE_ENDPOINT, {
        userId: user?.userId
      }, {
        headers: {
          'AUTH-TOKEN': authToken
        }
      });
      
      if (response.data.success) {
        setUserExperience(response.data.data);
      }
    } catch (err) {
      console.error('Error fetching user experience:', err);
    }
  };

  const fetchLeaderboard = async () => {
    try {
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
    }
  };

  const handleCreateRoom = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await customAxios.post(CREATE_PVP_ROOM_ENDPOINT, {
        ...roomForm,
        userId: user?.userId
      }, {
        headers: {
          'AUTH-TOKEN': authToken
        }
      });
      
      console.log('Create room response:', response.data);
      if (response.data.success) {
        const roomId = response.data.data.room_id;
        console.log('Room ID:', roomId);
        // Navigate to the room page
        navigate(`/student/practice/pvp/room/${roomId}`);
      } else {
        setError(response.data.message || 'Failed to create room');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create room');
    } finally {
      setLoading(false);
    }
  };

  const handleJoinRoom = async () => {
    if (!joinRoomCode.trim()) {
      setError('Please enter a room code');
      return;
    }
    
    setLoading(true);
    setError(null);
    
    try {
      const response = await customAxios.post(JOIN_PVP_ROOM_ENDPOINT, {
        room_code: joinRoomCode.trim(),
        userId: user?.userId
      }, {
        headers: {
          'AUTH-TOKEN': authToken
        }
      });
      
      console.log('Join room response:', response.data);
      if (response.data.success) {
        // Navigate to the room page
        navigate(`/student/practice/pvp/room/${joinRoomCode.trim()}`);
      } else {
        setError(response.data.message || 'Failed to join room');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to join room');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="tablet:p-10 desktop:px-24 flex flex-col justify-between gap-8 px-6 py-4 min-h-full bg-gradient-to-br from-indigo-900 via-purple-900 via-pink-900 to-orange-900 relative overflow-hidden">
      {/* Enhanced Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-20 left-10 w-32 h-32 bg-yellow-400/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute top-40 right-20 w-24 h-24 bg-pink-400/20 rounded-full blur-2xl animate-bounce"></div>
        <div className="absolute bottom-20 left-1/4 w-40 h-40 bg-blue-400/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-40 right-1/3 w-28 h-28 bg-green-400/20 rounded-full blur-2xl animate-bounce"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-purple-400/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute top-1/3 right-1/4 w-20 h-20 bg-orange-400/30 rounded-full blur-xl animate-bounce"></div>
        <div className="absolute bottom-1/3 left-1/3 w-16 h-16 bg-cyan-400/25 rounded-full blur-lg animate-pulse"></div>
      </div>

      {/* Enhanced Header Section */}
      <div className="text-center mb-8 relative z-10">
        <div className="inline-block p-6 bg-gradient-to-r from-yellow-400 via-orange-400 to-red-400 rounded-full mb-6 animate-pulse shadow-2xl">
          <h1 className="text-6xl font-black bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 bg-clip-text text-transparent mb-2 drop-shadow-lg">
            ⚔️ BATTLE ARENA ⚔️
          </h1>
        </div>
        <h2 className="text-4xl font-bold text-white mb-4 drop-shadow-lg animate-fade-in">
          Player vs Player
        </h2>
        <p className="text-yellow-200 text-xl max-w-4xl mx-auto font-semibold drop-shadow-md leading-relaxed">
          🏆 Challenge your friends and compete in real-time math battles! 
          🚀 Test your skills and earn experience points!
        </p>
        <div className="mt-4 flex justify-center space-x-4">
          <div className="flex items-center space-x-2 bg-gradient-to-r from-green-400/20 to-emerald-400/20 rounded-full px-4 py-2 border border-green-400/30">
            <span className="text-green-400">⚡</span>
            <span className="text-green-200 font-semibold">Real-time battles</span>
          </div>
          <div className="flex items-center space-x-2 bg-gradient-to-r from-blue-400/20 to-cyan-400/20 rounded-full px-4 py-2 border border-blue-400/30">
            <span className="text-blue-400">🏆</span>
            <span className="text-blue-200 font-semibold">Earn XP</span>
          </div>
          <div className="flex items-center space-x-2 bg-gradient-to-r from-purple-400/20 to-pink-400/20 rounded-full px-4 py-2 border border-purple-400/30">
            <span className="text-purple-400">🎯</span>
            <span className="text-purple-200 font-semibold">Multiple difficulties</span>
          </div>
        </div>
      </div>

      {/* Enhanced User Stats */}
      <div className="flex justify-center mb-8 relative z-10">
        <div className="bg-gradient-to-r from-purple-600/40 via-pink-600/40 to-orange-600/40 backdrop-blur-xl rounded-3xl p-8 border-2 border-yellow-400/50 shadow-2xl hover:shadow-yellow-400/20 transition-all duration-500">
          <div className="flex items-center space-x-12">
            <div className="flex items-center space-x-4 group">
              <div className="w-16 h-16 bg-gradient-to-r from-yellow-400 to-orange-400 rounded-full flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                <AiOutlineStar className="text-white" size={28} />
              </div>
              <div>
                <div className="text-3xl font-black text-white group-hover:text-yellow-200 transition-colors duration-300">{userExperience.experience_points}</div>
                <div className="text-yellow-200 font-semibold text-lg">XP Points</div>
              </div>
            </div>
            <div className="w-px h-16 bg-gradient-to-b from-transparent via-yellow-400/30 to-transparent"></div>
            <div className="flex items-center space-x-4 group">
              <div className="w-16 h-16 bg-gradient-to-r from-blue-400 to-cyan-400 rounded-full flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                <AiOutlineCrown className="text-white" size={28} />
              </div>
              <div>
                <div className="text-3xl font-black text-white group-hover:text-blue-200 transition-colors duration-300">Level {userExperience.level}</div>
                <div className="text-yellow-200 font-semibold text-lg">Current Level</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Enhanced Tab Navigation */}
      <div className="flex justify-center mb-8 relative z-10">
        <div className="bg-gradient-to-r from-purple-600/30 via-pink-600/30 to-orange-600/30 backdrop-blur-xl rounded-3xl p-4 border-2 border-yellow-400/50 shadow-2xl">
          <div className="flex space-x-4">
            {[
              { id: 'create', label: '🏗️ Create Room', icon: AiOutlinePlus, description: 'Set up your battle arena' },
              { id: 'join', label: '🚪 Join Room', icon: AiOutlineEnter, description: 'Enter existing battles' },
              { id: 'leaderboard', label: '🏆 Leaderboard', icon: AiOutlineTrophy, description: 'See top warriors' }
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex flex-col items-center space-y-2 px-8 py-6 rounded-2xl transition-all duration-500 font-bold text-lg min-w-[160px] ${
                    activeTab === tab.id
                      ? 'bg-gradient-to-r from-yellow-400 via-orange-400 to-red-400 text-white shadow-2xl transform scale-105'
                      : 'text-yellow-200 hover:text-white hover:bg-gradient-to-r hover:from-purple-500/50 hover:to-pink-500/50 hover:shadow-xl hover:scale-105'
                  }`}
                >
                  <Icon size={24} />
                  <span className="font-bold text-base">{tab.label}</span>
                  <span className={`text-xs font-medium ${activeTab === tab.id ? 'text-white/80' : 'text-yellow-200/60'}`}>
                    {tab.description}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div className="max-w-2xl mx-auto relative z-10">
          <div className="bg-red-500/20 backdrop-blur-xl rounded-2xl p-4 border-2 border-red-400/50">
            <p className="text-red-200 font-semibold text-center">{error}</p>
          </div>
        </div>
      )}

      {/* Content Sections */}
      {activeTab === 'create' && (
        <div className="max-w-2xl mx-auto relative z-10">
          <div className="text-center mb-8">
            <h2 className="text-5xl font-black text-white mb-4 drop-shadow-lg">
              🏗️ CREATE BATTLE ROOM
            </h2>
            <p className="text-yellow-200 text-xl font-semibold drop-shadow-md mb-4">
              Set up your battle arena and invite friends! ⚔️
            </p>
            <div className="flex justify-center space-x-4">
              <div className="flex items-center space-x-2 bg-gradient-to-r from-green-400/20 to-emerald-400/20 rounded-full px-4 py-2 border border-green-400/30">
                <span className="text-green-400">⚡</span>
                <span className="text-green-200 font-semibold text-sm">Quick setup</span>
              </div>
              <div className="flex items-center space-x-2 bg-gradient-to-r from-blue-400/20 to-cyan-400/20 rounded-full px-4 py-2 border border-blue-400/30">
                <span className="text-blue-400">🎯</span>
                <span className="text-blue-200 font-semibold text-sm">Custom difficulty</span>
              </div>
            </div>
          </div>
          
          <div className="bg-gradient-to-r from-purple-600/40 via-pink-600/40 to-orange-600/40 backdrop-blur-xl rounded-3xl p-8 border-2 border-yellow-400/50 shadow-2xl hover:shadow-yellow-400/20 transition-all duration-500">
            <div className="space-y-6">
              {/* Max Players */}
              <div className="group">
                <label className="block text-yellow-200 font-bold text-lg mb-3 group-hover:text-yellow-100 transition-colors duration-300">
                  👥 Number of Players
                </label>
                <select
                  value={roomForm.max_players}
                  onChange={(e) => setRoomForm({...roomForm, max_players: parseInt(e.target.value)})}
                  className="w-full bg-white border-2 border-yellow-400/50 rounded-2xl p-4 text-black font-semibold focus:border-yellow-300 focus:outline-none hover:border-yellow-300 transition-all duration-300 shadow-lg hover:shadow-xl"
                >
                  <option value={2} className="text-black">2 Players</option>
                  <option value={3} className="text-black">3 Players</option>
                  <option value={4} className="text-black">4 Players</option>
                </select>
              </div>

              {/* Number of Questions */}
              <div className="group">
                <label className="block text-yellow-200 font-bold text-lg mb-3 group-hover:text-yellow-100 transition-colors duration-300">
                  ❓ Number of Questions
                </label>
                <select
                  value={roomForm.number_of_questions}
                  onChange={(e) => setRoomForm({...roomForm, number_of_questions: parseInt(e.target.value)})}
                  className="w-full bg-white border-2 border-yellow-400/50 rounded-2xl p-4 text-black font-semibold focus:border-yellow-300 focus:outline-none hover:border-yellow-300 transition-all duration-300 shadow-lg hover:shadow-xl"
                >
                  <option value={5} className="text-black">5 Questions</option>
                  <option value={10} className="text-black">10 Questions</option>
                  <option value={15} className="text-black">15 Questions</option>
                  <option value={20} className="text-black">20 Questions</option>
                </select>
                     </div>

              {/* Time per Question */}
              <div className="group">
                <label className="block text-yellow-200 font-bold text-lg mb-3 group-hover:text-yellow-100 transition-colors duration-300">
                  ⏱️ Time per Question (seconds)
                </label>
                <select
                  value={roomForm.time_per_question}
                  onChange={(e) => setRoomForm({...roomForm, time_per_question: parseInt(e.target.value)})}
                  className="w-full bg-white border-2 border-yellow-400/50 rounded-2xl p-4 text-black font-semibold focus:border-yellow-300 focus:outline-none hover:border-yellow-300 transition-all duration-300 shadow-lg hover:shadow-xl"
                >
                  <option value={15} className="text-black">15 seconds</option>
                  <option value={30} className="text-black">30 seconds</option>
                  <option value={45} className="text-black">45 seconds</option>
                  <option value={60} className="text-black">60 seconds</option>
                </select>
                     </div>

              {/* Difficulty Level */}
              <div className="group">
                <label className="block text-yellow-200 font-bold text-lg mb-3 group-hover:text-yellow-100 transition-colors duration-300">
                  🎯 Difficulty Level
                </label>
                <select
                  value={roomForm.difficulty_level}
                  onChange={(e) => setRoomForm({...roomForm, difficulty_level: e.target.value})}
                  className="w-full bg-white border-2 border-yellow-400/50 rounded-2xl p-4 text-black font-semibold focus:border-yellow-300 focus:outline-none hover:border-yellow-300 transition-all duration-300 shadow-lg hover:shadow-xl"
                >
                  <option value="easy" className="text-black">🟢 Easy (2-3 operands, basic operations)</option>
                  <option value="medium" className="text-black">🟡 Medium (3-4 operands, includes squares)</option>
                  <option value="hard" className="text-black">🟠 Hard (4-5 operands, includes cubes & roots)</option>
                  <option value="expert" className="text-black">🔴 Expert (5-6+ operands, complex combinations)</option>
                </select>
                       </div>
                       
              <button
                onClick={handleCreateRoom}
                disabled={loading}
                className="w-full bg-gradient-to-r from-yellow-400 via-orange-400 to-red-400 hover:from-yellow-300 hover:via-orange-300 hover:to-red-300 disabled:opacity-50 text-white font-black py-6 px-8 rounded-2xl transition-all duration-500 transform hover:scale-105 shadow-2xl hover:shadow-yellow-400/50 text-xl relative overflow-hidden group"
              >
                <span className="relative z-10 flex items-center justify-center space-x-3">
                  {loading ? (
                    <>
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white"></div>
                      <span>Creating Room...</span>
                    </>
                  ) : (
                    <>
                      <span className="text-2xl">🏗️</span>
                      <span>CREATE ROOM</span>
                    </>
                  )}
                </span>
                <div className="absolute inset-0 bg-gradient-to-r from-yellow-300 via-orange-300 to-red-300 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              </button>
                     </div>
                   </div>
                 </div>
      )}

      {activeTab === 'join' && (
        <div className="max-w-2xl mx-auto relative z-10">
          <div className="text-center mb-8">
            <h2 className="text-4xl font-black text-white mb-4 drop-shadow-lg">
              🚪 JOIN BATTLE ROOM
            </h2>
            <p className="text-yellow-200 text-xl font-semibold drop-shadow-md">
              Enter the room code to join the battle! ⚔️
            </p>
          </div>
          
          <div className="bg-gradient-to-r from-purple-600/40 via-pink-600/40 to-orange-600/40 backdrop-blur-xl rounded-3xl p-8 border-2 border-yellow-400/50 shadow-2xl">
            <div className="space-y-6">
              <div>
                <label className="block text-yellow-200 font-bold text-lg mb-3">
                  🔑 Room Code
                </label>
                <input
                  type="text"
                  value={joinRoomCode}
                  onChange={(e) => setJoinRoomCode(e.target.value.toUpperCase())}
                  placeholder="Enter room code (e.g., ABC123)"
                  className="w-full bg-white border-2 border-yellow-400/50 rounded-2xl p-4 text-black font-semibold focus:border-yellow-300 focus:outline-none placeholder-gray-500"
                  maxLength={10}
                />
              </div>

              <button
                onClick={handleJoinRoom}
                disabled={loading || !joinRoomCode.trim()}
                className="w-full bg-gradient-to-r from-green-400 via-emerald-400 to-teal-400 hover:from-green-300 hover:via-emerald-300 hover:to-teal-300 disabled:opacity-50 text-white font-black py-4 px-8 rounded-2xl transition-all duration-500 transform hover:scale-105 shadow-2xl hover:shadow-green-400/50 text-lg"
              >
                {loading ? '🚪 Joining Room...' : '🚪 JOIN ROOM'}
              </button>
            </div>
          </div>
        </div>
      )}

             {activeTab === 'leaderboard' && (
          <div className="max-w-4xl mx-auto relative z-10">
            <div className="text-center mb-8">
              <h2 className="text-4xl font-black text-white mb-4 drop-shadow-lg">🏆 PVP LEADERBOARD</h2>
              <p className="text-yellow-200 text-xl font-semibold drop-shadow-md">Top warriors this week! ⚔️</p>
              
              {/* Refresh Button */}
              <button
                onClick={fetchLeaderboard}
                className="mt-4 px-6 py-2 bg-gradient-to-r from-yellow-400 to-orange-400 text-white font-bold rounded-full hover:from-yellow-300 hover:to-orange-300 transition-all duration-300 shadow-lg hover:shadow-xl"
              >
                🔄 Refresh Leaderboard
              </button>
              
              {/* Current User Rank */}
              {currentUserRank && (
                <div className="mt-4 p-4 bg-gradient-to-r from-blue-600/40 to-purple-600/40 rounded-2xl border-2 border-blue-400/50">
                  <p className="text-blue-200 font-bold text-lg">
                    🎯 Your Rank: #{currentUserRank} out of {leaderboardData?.total_players || 0} players
                  </p>
                </div>
              )}
              
              {/* Message for users with 0 XP */}
              {userExperience.experience_points === 0 && (
                <div className="mt-4 p-4 bg-gradient-to-r from-green-600/40 to-emerald-600/40 rounded-2xl border-2 border-green-400/50">
                  <p className="text-green-200 font-bold text-lg">
                    🚀 Start your journey! Play PVP battles to earn XP and climb the leaderboard!
                  </p>
                </div>
              )}
            </div>
            
            <div className="bg-gradient-to-r from-purple-600/40 via-pink-600/40 to-orange-600/40 backdrop-blur-xl rounded-3xl border-2 border-yellow-400/50 overflow-hidden shadow-2xl">
              {leaderboardData && leaderboardData.leaderboard.length > 0 ? (
                <div className="p-6">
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
                  
                  {/* Total Players Info */}
                  <div className="mt-6 text-center">
                    <p className="text-gray-300 text-sm">
                      Showing top 10 out of {leaderboardData.total_players} total players
                    </p>
                  </div>
                </div>
              ) : (
                <div className="p-6 text-center">
                  <div className="text-yellow-200 font-semibold text-lg">
                    🚧 No players yet! 🚧
                  </div>
                  <div className="text-yellow-200/70 text-sm mt-2">
                    Start playing PVP battles to see your ranking!
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
    </div>
  );
};

export default PvPSection; 