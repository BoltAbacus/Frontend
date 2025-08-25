import { FC, useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  AiOutlineUser, 
  AiOutlineClockCircle,
  AiOutlinePlayCircle,
  AiOutlineCrown,
  AiOutlineCheck,
  AiOutlineClose
} from 'react-icons/ai';

import { useAuthStore } from '@store/authStore';
import customAxios from '@helpers/axios';
import { 
  GET_PVP_ROOM_DETAILS_ENDPOINT,
  GET_USER_EXPERIENCE_ENDPOINT,
  LOGIN_PAGE
} from '@constants/routes';

// Function to decode JWT token and extract userId
const decodeToken = (token: string) => {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
      return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
    }).join(''));
    return JSON.parse(jsonPayload);
  } catch (error) {
    console.error('Error decoding token:', error);
    return null;
  }
};

interface Player {
  player: {
    userId: number;
    firstName: string;
    lastName: string;
  };
  status: string;
  is_ready: boolean;
  score: number;
  joined_at: string;
}

interface RoomDetails {
  room_id: string;
  creator: {
    userId: number;
    firstName: string;
    lastName: string;
  };
  max_players: number;
  current_players: number;
  status: string;
  number_of_questions: number;
  time_per_question: number;
  created_at: string;
  players: Player[];
}

const PvPRoomPage: FC = () => {
  const { roomId } = useParams<{ roomId: string }>();
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const authToken = useAuthStore((state) => state.authToken);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  
  // Get userId from user object or decode from token
  const userId = user?.userId || (authToken ? decodeToken(authToken)?.userId : null);
  
  // Debug logging
  console.log('PvPRoomPage - Auth state:', { 
    isAuthenticated, 
    user, 
    userObjectUserId: user?.userId,
    tokenUserId: authToken ? decodeToken(authToken)?.userId : null,
    finalUserId: userId,
    authToken: !!authToken,
    localStorage: localStorage.getItem('AuthStore')
  });
  
  const [roomDetails, setRoomDetails] = useState<RoomDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);

  // Wait for user data to be loaded from localStorage
  useEffect(() => {
    if (roomId && isAuthenticated && userId) {
      fetchRoomDetails();
      // Poll for room updates every 2 seconds
      const interval = setInterval(fetchRoomDetails, 2000);
      return () => clearInterval(interval);
    }
  }, [roomId, isAuthenticated, userId]);

  // More frequent polling when game is starting or active
  useEffect(() => {
    if (roomDetails && (roomDetails.status === 'starting' || roomDetails.status === 'active')) {
      console.log('Room page - Fast polling for status:', roomDetails.status);
      const fastInterval = setInterval(fetchRoomDetails, 500); // Check every 500ms
      return () => clearInterval(fastInterval);
    }
  }, [roomDetails?.status]);

  // Handle case where user data is still loading
  useEffect(() => {
    if (isAuthenticated && !userId) {
      console.log('User is authenticated but userId is not available yet');
    }
  }, [isAuthenticated, userId]);

  // Update isReady state based on current player's status
  useEffect(() => {
    if (roomDetails) {
      const currentPlayer = roomDetails.players?.find(p => p.player?.userId === userId);
      if (currentPlayer) {
        setIsReady(currentPlayer.is_ready);
      }
    }
  }, [roomDetails, userId]);

  const fetchRoomDetails = async () => {
    try {
      const response = await customAxios.post(GET_PVP_ROOM_DETAILS_ENDPOINT, {
        room_id: roomId
      }, {
        headers: {
          'AUTH-TOKEN': authToken
        }
      });
      
              if (response.data.success) {
          setRoomDetails(response.data.data);
          
          console.log('Room page - Room status:', response.data.data.status);
          
          // Check if game is active
          if (response.data.data.status === 'active') {
            console.log('Room page - Game is active, navigating to game page');
            // Navigate to game page
            navigate(`/student/practice/pvp/game/${roomId}`);
            return; // Stop further processing
          }
          
          // Check if game is starting
          if (response.data.data.status === 'starting') {
            console.log('Room page - Game is starting, will check again soon');
          }
        } else {
          setError(response.data.message || 'Failed to fetch room details');
        }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch room details');
    } finally {
      setLoading(false);
    }
  };

  const handleReady = async () => {
    try {
      setLoading(true);
      const response = await customAxios.post('/setPlayerReady/', {
        room_id: roomId,
        is_ready: !isReady
      }, {
        headers: {
          'AUTH-TOKEN': authToken
        }
      });

      if (response.data.success) {
        setIsReady(!isReady);
        // Refresh room details to get updated player states
        fetchRoomDetails();
      } else {
        setError(response.data.message || 'Failed to update ready status');
      }
    } catch (err: any) {
      console.error('Error setting ready status:', err);
      setError(err.response?.data?.message || 'Failed to update ready status');
    } finally {
      setLoading(false);
    }
  };

  const handleStartGame = async () => {
    try {
      setLoading(true);
      const response = await customAxios.post('/startPVPGame/', {
        room_id: roomId
      }, {
        headers: {
          'AUTH-TOKEN': authToken
        }
      });

      if (response.data.success) {
        // Navigate to game page
        navigate(`/student/practice/pvp/game/${roomId}`);
      } else {
        setError(response.data.message || 'Failed to start game');
      }
    } catch (err: any) {
      console.error('Error starting game:', err);
      setError(err.response?.data?.message || 'Failed to start game');
    } finally {
      setLoading(false);
    }
  };

  const startCountdown = () => {
    setCountdown(3);
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev === null || prev <= 1) {
          clearInterval(timer);
          return null;
        }
        return prev - 1;
      });
    }, 1000);
  };

  // Add defensive check for user
  if (!isAuthenticated) {
    navigate(LOGIN_PAGE);
    return null;
  }

  if (!userId) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 via-pink-900 to-orange-900">
        <div className="text-white text-xl font-bold">Loading user data...</div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 via-pink-900 to-orange-900">
        <div className="text-white text-2xl font-bold">Loading room...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 via-pink-900 to-orange-900">
        <div className="text-red-200 text-xl font-bold">{error}</div>
      </div>
    );
  }

  if (!roomDetails) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 via-pink-900 to-orange-900">
        <div className="text-white text-xl font-bold">Room not found</div>
      </div>
    );
  }

  // Now that we know roomDetails exists, we can safely access its properties
  const isCreator = roomDetails.creator?.userId === userId;
  const currentPlayer = roomDetails.players?.find(p => p.player?.userId === userId);

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 via-pink-900 to-orange-900 p-6">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-4xl font-black text-white mb-4 drop-shadow-lg">
          ⚔️ BATTLE ROOM
        </h1>
        <div className="bg-gradient-to-r from-purple-600/40 via-pink-600/40 to-orange-600/40 backdrop-blur-xl rounded-3xl p-4 border-2 border-yellow-400/50">
          <div className="text-2xl font-bold text-yellow-200">Room Code: {roomDetails.room_id}</div>
          <div className="text-white font-semibold">
            {roomDetails.current_players}/{roomDetails.max_players} Players
          </div>
        </div>
      </div>

      {/* Countdown Overlay */}
      {countdown !== null && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
          <div className="text-8xl font-black text-yellow-400 animate-pulse">
            {countdown}
          </div>
        </div>
      )}

      {/* Room Info */}
      <div className="max-w-4xl mx-auto mb-8">
        <div className="bg-gradient-to-r from-purple-600/40 via-pink-600/40 to-orange-600/40 backdrop-blur-xl rounded-3xl p-6 border-2 border-yellow-400/50">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
            <div>
              <div className="text-yellow-200 font-bold text-lg">Questions</div>
              <div className="text-white text-3xl font-black">{roomDetails.number_of_questions}</div>
            </div>
            <div>
              <div className="text-yellow-200 font-bold text-lg">Time per Question</div>
              <div className="text-white text-3xl font-black">{roomDetails.time_per_question}s</div>
            </div>
            <div>
              <div className="text-yellow-200 font-bold text-lg">Status</div>
              <div className="text-white text-2xl font-black capitalize">{roomDetails.status}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Players List */}
      <div className="max-w-4xl mx-auto mb-8">
        <div className="bg-gradient-to-r from-purple-600/40 via-pink-600/40 to-orange-600/40 backdrop-blur-xl rounded-3xl p-6 border-2 border-yellow-400/50">
          <h2 className="text-2xl font-black text-white mb-6 text-center">👥 Players</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {roomDetails.players?.map((player, index) => (
              <div key={index} className="bg-gradient-to-r from-purple-500/20 via-pink-500/20 to-orange-500/20 rounded-2xl p-4 border border-yellow-400/30">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-gradient-to-r from-yellow-400 to-orange-400 rounded-full flex items-center justify-center">
                      <AiOutlineUser className="text-white" size={24} />
                    </div>
                    <div>
                      <div className="text-white font-bold text-lg">
                        {player.player?.firstName || 'Unknown'} {player.player?.lastName || 'Player'}
                      </div>
                      <div className="text-yellow-200 text-sm">
                        {player.player?.userId === roomDetails.creator?.userId ? '👑 Creator' : 'Player'}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    {player.is_ready ? (
                      <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                        <AiOutlineCheck className="text-white" size={16} />
                      </div>
                    ) : (
                      <div className="w-8 h-8 bg-gray-500 rounded-full flex items-center justify-center">
                        <AiOutlineClockCircle className="text-white" size={16} />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Ready Status Display - All players are ready by default */}
      {currentPlayer && (
        <div className="max-w-2xl mx-auto text-center mb-6">
          <div className="px-8 py-4 bg-gradient-to-r from-green-400 via-emerald-400 to-teal-400 text-white rounded-2xl font-black text-lg">
            ✅ Ready!
          </div>
        </div>
      )}

      {/* Creator Controls */}
      {isCreator && roomDetails.status === 'waiting' && (
        <div className="max-w-2xl mx-auto text-center">
          <div className="bg-gradient-to-r from-purple-600/40 via-pink-600/40 to-orange-600/40 backdrop-blur-xl rounded-3xl p-6 border-2 border-yellow-400/50">
            <div className="text-yellow-200 font-bold text-lg mb-4">
              Waiting for more players to join...
            </div>
            <div className="text-white text-sm mb-4">
              {roomDetails.players?.length || 0}/{roomDetails.max_players} players joined
            </div>
            
            {/* Start Game Button - Only show if there are at least 2 players */}
            {roomDetails.players?.length >= 2 && (
              <button
                onClick={handleStartGame}
                disabled={loading}
                className="px-8 py-4 bg-gradient-to-r from-green-500 via-emerald-500 to-teal-500 text-white rounded-2xl font-black text-lg transition-all duration-500 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? '⏳ Starting...' : '🚀 Start Game!'}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default PvPRoomPage;
