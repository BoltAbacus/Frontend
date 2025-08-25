import { FC, useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  AiOutlineCheck, 
  AiOutlineClose,
  AiOutlineClockCircle,
  AiOutlineTrophy,
  AiOutlineFire
} from 'react-icons/ai';

import { useAuthStore } from '@store/authStore';
import { useExperienceStore } from '@store/experienceStore';
import customAxios from '@helpers/axios';
import { 
  GET_PVP_ROOM_DETAILS_ENDPOINT,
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

interface Question {
  questionId: number;
  question: string;
  options: string[];
  correctAnswer: string;
}

interface Player {
  player: {
    userId: number;
    firstName: string;
    lastName: string;
  };
  is_ready: boolean;
  score: number;
  correct_answers: number;
  total_time: number;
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
  difficulty_level: string;
  created_at: string;
  players: Player[];
}

const PvPGamePage: FC = () => {
  const { roomId } = useParams<{ roomId: string }>();
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const authToken = useAuthStore((state) => state.authToken);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  
  // Get userId from user object or decode from token
  const userId = user?.userId || (authToken ? decodeToken(authToken)?.userId : null);
  
  const [roomDetails, setRoomDetails] = useState<RoomDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);
  const [timeLeft, setTimeLeft] = useState<number>(30);
  const [selectedAnswer, setSelectedAnswer] = useState<string>('');
  const [gameFinished, setGameFinished] = useState(false);
  const [gameResult, setGameResult] = useState<any>(null);
  const [playerAnswers, setPlayerAnswers] = useState<{[key: number]: string}>({});
  const [playerScore, setPlayerScore] = useState(0);
  const [playerCorrectAnswers, setPlayerCorrectAnswers] = useState(0);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [waitingForOpponent, setWaitingForOpponent] = useState(false);
  const [isWinner, setIsWinner] = useState(false);
  const countdownStartedRef = useRef(false);
  const timerRunningRef = useRef(false);
  const { updateExperience } = useExperienceStore();

  // Debug: Log when component renders
  console.log('🎨 PvPGamePage rendered with new UI colors!', new Date().toISOString());

  // Update experience when game results are shown
  useEffect(() => {
    if (gameFinished && gameResult && !waitingForOpponent) {
      const experienceEarned = gameResult.is_draw ? 25 : (isWinner ? 50 : 10);
      updateExperience(experienceEarned);
      console.log(`🎯 Experience updated: +${experienceEarned} XP`);
      
      // Sync with backend immediately to ensure sidebar shows correct values
      const { syncWithBackend } = useExperienceStore.getState();
      syncWithBackend();
      console.log('🔄 Syncing experience store with backend...');
    }
  }, [gameFinished, gameResult, waitingForOpponent, isWinner, updateExperience]);

  // Generate random math questions based on difficulty level
  const generateMathQuestion = (): Question => {
    const difficulty = roomDetails?.difficulty_level || 'medium';
    console.log('Generating question for difficulty:', difficulty);
    
    let question, answer;
    
    if (difficulty === 'easy') {
      // Easy: 2-3 operands, basic operations
      const operations = ['+', '-', '*', '/'];
      const numOperands = Math.floor(Math.random() * 2) + 2; // 2-3 operands
      
      let questionStr = '';
      let currentAnswer = Math.floor(Math.random() * 50) + 1;
      questionStr = currentAnswer.toString();
      
      for (let i = 1; i < numOperands; i++) {
        const operation = operations[Math.floor(Math.random() * operations.length)];
        let num = Math.floor(Math.random() * 20) + 1;
        
        switch (operation) {
          case '+':
            currentAnswer += num;
            questionStr += ` + ${num}`;
            break;
          case '-':
            // Ensure subtraction doesn't go negative
            if (currentAnswer <= num) {
              num = Math.floor(currentAnswer / 2);
            }
            currentAnswer -= num;
            questionStr += ` - ${num}`;
            break;
          case '*':
            currentAnswer *= num;
            questionStr += ` × ${num}`;
            break;
          case '/':
            // Ensure division results in whole number
            if (currentAnswer % num !== 0) {
              // Find a divisor that works
              const divisors = [];
              for (let d = 1; d <= Math.min(currentAnswer, 20); d++) {
                if (currentAnswer % d === 0) {
                  divisors.push(d);
                }
              }
              num = divisors[Math.floor(Math.random() * divisors.length)] || 1;
            }
            currentAnswer = Math.floor(currentAnswer / num);
            questionStr += ` ÷ ${num}`;
            break;
        }
      }
      
      question = `${questionStr} = ?`;
      answer = currentAnswer;
      
    } else if (difficulty === 'medium') {
      // Medium: 3-4 operands, includes squares
      const operations = ['+', '-', '*', '/', '²'];
      const numOperands = Math.floor(Math.random() * 2) + 3; // 3-4 operands
      
      let questionStr = '';
      let currentAnswer = Math.floor(Math.random() * 30) + 1;
      questionStr = currentAnswer.toString();
      
      for (let i = 1; i < numOperands; i++) {
        const operation = operations[Math.floor(Math.random() * operations.length)];
        let num = Math.floor(Math.random() * 15) + 1;
        
        switch (operation) {
          case '²':
            currentAnswer = currentAnswer ** 2;
            questionStr += '²';
            break;
          case '+':
            currentAnswer += num;
            questionStr += ` + ${num}`;
            break;
          case '-':
            if (currentAnswer <= num) {
              num = Math.floor(currentAnswer / 2);
            }
            currentAnswer -= num;
            questionStr += ` - ${num}`;
            break;
          case '*':
            currentAnswer *= num;
            questionStr += ` × ${num}`;
            break;
          case '/':
            if (currentAnswer % num !== 0) {
              const divisors = [];
              for (let d = 1; d <= Math.min(currentAnswer, 15); d++) {
                if (currentAnswer % d === 0) {
                  divisors.push(d);
                }
              }
              num = divisors[Math.floor(Math.random() * divisors.length)] || 1;
            }
            currentAnswer = Math.floor(currentAnswer / num);
            questionStr += ` ÷ ${num}`;
            break;
        }
      }
      
      question = `${questionStr} = ?`;
      answer = currentAnswer;
      
    } else if (difficulty === 'hard') {
      // Hard: 4-5 operands, includes cubes and square roots
      const operations = ['+', '-', '*', '/', '²', '³', '√'];
      const numOperands = Math.floor(Math.random() * 2) + 4; // 4-5 operands
      
      let questionStr = '';
      let currentAnswer = Math.floor(Math.random() * 25) + 1;
      questionStr = currentAnswer.toString();
      
      for (let i = 1; i < numOperands; i++) {
        const operation = operations[Math.floor(Math.random() * operations.length)];
        let num = Math.floor(Math.random() * 12) + 1;
        
        switch (operation) {
          case '²':
            currentAnswer = currentAnswer ** 2;
            questionStr += '²';
            break;
          case '³':
            currentAnswer = currentAnswer ** 3;
            questionStr += '³';
            break;
          case '√':
            // Ensure square root results in whole number
            const perfectSquare = Math.floor(Math.sqrt(currentAnswer)) ** 2;
            if (perfectSquare === currentAnswer) {
              currentAnswer = Math.floor(Math.sqrt(currentAnswer));
              questionStr += '√';
            } else {
              // If not perfect square, use multiplication instead
              currentAnswer *= num;
              questionStr += ` × ${num}`;
            }
            break;
          case '+':
            currentAnswer += num;
            questionStr += ` + ${num}`;
            break;
          case '-':
            if (currentAnswer <= num) {
              num = Math.floor(currentAnswer / 2);
            }
            currentAnswer -= num;
            questionStr += ` - ${num}`;
            break;
          case '*':
            currentAnswer *= num;
            questionStr += ` × ${num}`;
            break;
          case '/':
            if (currentAnswer % num !== 0) {
              const divisors = [];
              for (let d = 1; d <= Math.min(currentAnswer, 12); d++) {
                if (currentAnswer % d === 0) {
                  divisors.push(d);
                }
              }
              num = divisors[Math.floor(Math.random() * divisors.length)] || 1;
            }
            currentAnswer = Math.floor(currentAnswer / num);
            questionStr += ` ÷ ${num}`;
            break;
        }
      }
      
      question = `${questionStr} = ?`;
      answer = currentAnswer;
      
    } else { // expert
      // Expert: 5-6+ operands, complex combinations including cube roots
      const operations = ['+', '-', '*', '/', '²', '³', '√', '∛'];
      const numOperands = Math.floor(Math.random() * 2) + 5; // 5-6 operands
      
      let questionStr = '';
      let currentAnswer = Math.floor(Math.random() * 20) + 1;
      questionStr = currentAnswer.toString();
      
      for (let i = 1; i < numOperands; i++) {
        const operation = operations[Math.floor(Math.random() * operations.length)];
        let num = Math.floor(Math.random() * 10) + 1;
        
        switch (operation) {
          case '²':
            currentAnswer = currentAnswer ** 2;
            questionStr += '²';
            break;
          case '³':
            currentAnswer = currentAnswer ** 3;
            questionStr += '³';
            break;
          case '√':
            const perfectSquare = Math.floor(Math.sqrt(currentAnswer)) ** 2;
            if (perfectSquare === currentAnswer) {
              currentAnswer = Math.floor(Math.sqrt(currentAnswer));
              questionStr += '√';
            } else {
              currentAnswer *= num;
              questionStr += ` × ${num}`;
            }
            break;
          case '∛':
            const perfectCube = Math.floor(Math.cbrt(currentAnswer)) ** 3;
            if (perfectCube === currentAnswer) {
              currentAnswer = Math.floor(Math.cbrt(currentAnswer));
              questionStr += '∛';
            } else {
              currentAnswer *= num;
              questionStr += ` × ${num}`;
            }
            break;
          case '+':
            currentAnswer += num;
            questionStr += ` + ${num}`;
            break;
          case '-':
            if (currentAnswer <= num) {
              num = Math.floor(currentAnswer / 2);
            }
            currentAnswer -= num;
            questionStr += ` - ${num}`;
            break;
          case '*':
            currentAnswer *= num;
            questionStr += ` × ${num}`;
            break;
          case '/':
            if (currentAnswer % num !== 0) {
              const divisors = [];
              for (let d = 1; d <= Math.min(currentAnswer, 10); d++) {
                if (currentAnswer % d === 0) {
                  divisors.push(d);
                }
              }
              num = divisors[Math.floor(Math.random() * divisors.length)] || 1;
            }
            currentAnswer = Math.floor(currentAnswer / num);
            questionStr += ` ÷ ${num}`;
            break;
        }
      }
      
      question = `${questionStr} = ?`;
      answer = currentAnswer;
    }
    
    // Ensure answer is positive
    if (answer <= 0) {
      answer = Math.abs(answer) + 1;
    }
    
    // Generate exactly 4 unique wrong options
    const wrongOptions = new Set<number>();
    while (wrongOptions.size < 3) {
      const wrongOption: number = answer + Math.floor(Math.random() * 20) - 10; // ±10 range
      if (wrongOption !== answer && wrongOption > 0 && !wrongOptions.has(wrongOption)) {
        wrongOptions.add(wrongOption);
      }
    }
    
    // Convert to array and add correct answer
    const options = [answer.toString(), ...Array.from(wrongOptions).map(opt => opt.toString())];
    
    // Shuffle options
    for (let i = options.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [options[i], options[j]] = [options[j], options[i]];
    }

    const generatedQuestion = {
      questionId: currentQuestionIndex + 1,
      question,
      options,
      correctAnswer: answer.toString()
    };

    console.log('Generated question for difficulty', difficulty, ':', generatedQuestion);
    return generatedQuestion;
  };

  // Fetch room details and start game
  useEffect(() => {
    if (roomId && isAuthenticated && userId) {
      fetchRoomDetails();
      // Poll for room updates every 1 second
      const interval = setInterval(fetchRoomDetails, 1000);
      return () => clearInterval(interval);
    }
  }, [roomId, isAuthenticated, userId]);

  // Additional polling for leaderboard updates during active game
  useEffect(() => {
    if (roomId && isAuthenticated && userId && roomDetails?.status === 'active' && !gameFinished) {
      // Poll more frequently during active game for real-time leaderboard updates
      const leaderboardInterval = setInterval(fetchRoomDetails, 2000);
      return () => clearInterval(leaderboardInterval);
    }
  }, [roomId, isAuthenticated, userId, roomDetails?.status, gameFinished]);

  // Additional frequent polling for real-time leaderboard updates during active games
  useEffect(() => {
    if (roomDetails?.status === 'active' && !gameFinished && !waitingForOpponent) {
      console.log('Starting frequent leaderboard polling...');
      const leaderboardInterval = setInterval(fetchRoomDetails, 1000); // Poll every second for real-time updates
      return () => clearInterval(leaderboardInterval);
    }
  }, [roomDetails?.status, gameFinished, waitingForOpponent]);

  // Poll for game results when waiting for opponent
  useEffect(() => {
    if (waitingForOpponent && roomId && isAuthenticated && userId) {
      console.log('Starting to poll for game results...');
      const checkResultsInterval = setInterval(async () => {
        try {
          console.log('Checking for game results...');
          
          // First check room status to see if game is finished
          const roomResponse = await customAxios.post(GET_PVP_ROOM_DETAILS_ENDPOINT, {
            room_id: roomId
          }, {
            headers: {
              'AUTH-TOKEN': authToken
            }
          });
          
          console.log('Room status response:', roomResponse.data);
          
          // If room status is finished, try to get game results
          if (roomResponse.data.success && roomResponse.data.data.status === 'finished') {
            console.log('Room is finished, checking for game results...');
            
            const response = await customAxios.post('/getPVPGameResult/', {
              room_id: roomId
            }, {
              headers: {
                'AUTH-TOKEN': authToken
              }
            });
            
            console.log('Game results response:', response.data);
            
            if (response.data.success && response.data.data) {
              console.log('Game results found, showing final results');
              setGameResult(response.data.data);
              
              // Determine if current user is the winner
              const currentUserIsWinner = response.data.data.winner_id === userId;
              console.log('Current user winner status:', currentUserIsWinner, 'Winner ID:', response.data.data.winner_id, 'Current user ID:', userId);
              setIsWinner(currentUserIsWinner);
              
              setWaitingForOpponent(false);
            }
          } else {
            console.log('Room not finished yet, continuing to wait...');
          }
        } catch (err: any) {
          // If it's a 404 error, it means no game result exists yet (opponent hasn't finished)
          if (err.response?.status === 404) {
            console.log('No game result yet, opponent still playing...');
          } else {
            console.error('Error checking game results:', err);
          }
        }
      }, 2000); // Check every 2 seconds

      return () => clearInterval(checkResultsInterval);
    }
  }, [waitingForOpponent, roomId, isAuthenticated, userId, authToken]);

  // Handle countdown and question progression
  useEffect(() => {
    console.log('Countdown useEffect - roomDetails:', roomDetails?.status, 'gameFinished:', gameFinished, 'currentQuestion:', !!currentQuestion, 'countdownStarted:', countdownStartedRef.current);
    if (roomDetails && roomDetails.status === 'active' && !gameFinished && !currentQuestion && !countdownStartedRef.current) {
      console.log('Starting countdown...');
      countdownStartedRef.current = true;
      // Start with countdown
      setCountdown(3);
      const countdownInterval = setInterval(() => {
        setCountdown(prev => {
          console.log('Countdown tick:', prev);
          if (prev === null || prev <= 1) {
            clearInterval(countdownInterval);
            console.log('Countdown finished, starting game...');
            startGame();
            return null;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(countdownInterval);
    }
  }, [roomDetails?.status, gameFinished, currentQuestion]);

  // Timer for each question
  useEffect(() => {
    console.log('Timer useEffect - currentQuestion:', !!currentQuestion, 'timeLeft:', timeLeft, 'gameFinished:', gameFinished, 'countdown:', countdown, 'timerRunning:', timerRunningRef.current);
    if (currentQuestion && !gameFinished && countdown === null && !timerRunningRef.current) {
      console.log('Starting timer for question:', currentQuestion.questionId);
      timerRunningRef.current = true;
      const timer = setInterval(() => {
        setTimeLeft(prev => {
          console.log('Timer tick:', prev);
          if (prev <= 1) {
            console.log('Time up for question:', currentQuestion.questionId);
            timerRunningRef.current = false;
            handleTimeUp();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => {
        console.log('Clearing timer for question:', currentQuestion.questionId);
        timerRunningRef.current = false;
        clearInterval(timer);
      };
    }
  }, [currentQuestion?.questionId, gameFinished, countdown]); // Use questionId to track question changes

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
        console.log('Game page - Room details:', response.data.data);
        setRoomDetails(response.data.data);
        
        // Don't set time left from fetchRoomDetails - let the timer handle itself
        // This prevents any interference with the active timer
      } else {
        setError(response.data.message || 'Failed to fetch room details');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch room details');
    } finally {
      setLoading(false);
    }
  };

  const startGame = () => {
    console.log('Starting game...');
    const firstQuestion = generateMathQuestion();
    console.log('First question:', firstQuestion);
    setCurrentQuestion(firstQuestion);
    setTimeLeft(roomDetails?.time_per_question || 30);
    console.log('Question set, time left:', roomDetails?.time_per_question || 30);
  };

  const handleAnswerSelect = (answer: string) => {
    setSelectedAnswer(answer);
  };

  const handleSubmitAnswer = async () => {
    if (!selectedAnswer || !currentQuestion) return;

    const isCorrect = selectedAnswer === currentQuestion.correctAnswer;
    
    // Calculate new values
    const newScore = isCorrect ? playerScore + 10 : playerScore;
    const newCorrectAnswers = isCorrect ? playerCorrectAnswers + 1 : playerCorrectAnswers;
    
    if (isCorrect) {
      setPlayerScore(newScore);
      setPlayerCorrectAnswers(newCorrectAnswers);
    }

    // Store answer
    setPlayerAnswers(prev => ({
      ...prev,
      [currentQuestionIndex]: selectedAnswer
    }));

    // Immediately update backend with current progress
    try {
      console.log('🔄 Calling updatePlayerProgress API with:', {
        room_id: roomId,
        score: newScore,
        correct_answers: newCorrectAnswers,
        current_question: currentQuestionIndex + 1
      });
      
      const response = await customAxios.post('/updatePlayerProgress/', {
        room_id: roomId,
        score: newScore,
        correct_answers: newCorrectAnswers,
        current_question: currentQuestionIndex + 1
      }, {
        headers: {
          'auth-token': authToken
        }
      });
      
      console.log('✅ Player progress updated on backend - Response:', response.data);
    } catch (err: any) {
      console.error('❌ Failed to update player progress:', err);
      console.error('❌ Error response:', err.response?.data);
      console.error('❌ Error status:', err.response?.status);
    }

    // Refresh leaderboard to show updated scores
    await fetchRoomDetails();

    // Move to next question or end game
    if (currentQuestionIndex < (roomDetails?.number_of_questions || 10) - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      const nextQuestion = generateMathQuestion();
      setCurrentQuestion(nextQuestion);
      setTimeLeft(roomDetails?.time_per_question || 30);
      setSelectedAnswer('');
    } else {
      // Game finished
      endGame();
    }
  };

  const handleTimeUp = async () => {
    // Auto-submit empty answer when time runs out
    if (currentQuestionIndex < (roomDetails?.number_of_questions || 10) - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      const nextQuestion = generateMathQuestion();
      setCurrentQuestion(nextQuestion);
      setTimeLeft(roomDetails?.time_per_question || 30);
      setSelectedAnswer('');
      
      // Update backend with current progress (no change in score/correct answers for time up)
      try {
        await customAxios.post('/updatePlayerProgress/', {
          room_id: roomId,
          score: playerScore,
          correct_answers: playerCorrectAnswers,
          current_question: currentQuestionIndex + 1
        }, {
          headers: {
            'auth-token': authToken
          }
        });
        
        console.log('Player progress updated on backend after time up');
      } catch (err) {
        console.error('Failed to update player progress after time up:', err);
      }
      
      // Refresh leaderboard after time up as well
      await fetchRoomDetails();
    } else {
      // Game finished
      endGame();
    }
  };

  const endGame = async () => {
    setGameFinished(true);
    setWaitingForOpponent(true);
    
    try {
      // Submit final results to backend
      const response = await customAxios.post('/submitPVPGameResult/', {
        room_id: roomId,
        score: playerScore,
        correct_answers: playerCorrectAnswers,
        total_time: (roomDetails?.number_of_questions || 10) * (roomDetails?.time_per_question || 30) - timeLeft
      }, {
        headers: {
          'AUTH-TOKEN': authToken
        }
      });

      if (response.data.success) {
        // Don't immediately set waitingForOpponent to false
        // Let the polling mechanism handle when both players are done
        console.log('Game results submitted successfully');
      }
    } catch (err) {
      console.error('Error submitting game result:', err);
      setWaitingForOpponent(false);
    }
  };

  // Handle case where user data is still loading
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
        <div className="text-white text-2xl font-bold">Loading game...</div>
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

  // Waiting for opponent screen
  if (waitingForOpponent) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-800 p-4 flex items-center justify-center">
        <div className="text-center max-w-md">
          <div className="text-6xl mb-4 animate-pulse">⏳</div>
          <h1 className="text-2xl font-black text-white mb-3">
            Waiting for Opponent...
          </h1>
          <p className="text-blue-200 text-lg mb-4">
            You finished first! Waiting for your opponent to complete the game.
          </p>
          <div className="bg-gradient-to-r from-slate-700/60 to-purple-700/60 backdrop-blur-xl rounded-2xl p-4 border border-slate-500/30 shadow-lg">
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center">
                <div className="text-blue-200 font-bold text-sm">Your Score</div>
                <div className="text-white text-2xl font-black">{playerScore}</div>
              </div>
              <div className="text-center">
                <div className="text-emerald-200 font-bold text-sm">Correct Answers</div>
                <div className="text-white text-2xl font-black">{playerCorrectAnswers}/{roomDetails.number_of_questions}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Game finished - show results
  if (gameFinished && !waitingForOpponent) {
    // Check if it's a draw from backend response or by comparing scores
    const isDraw = gameResult?.is_draw || (gameResult && gameResult.winner_score === gameResult.loser_score);
    
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-800 p-4">
        <div className="max-w-md mx-auto">
          <div className="text-center mb-4">
            <h1 className="text-2xl font-black text-white mb-2 drop-shadow-lg">
              🏆 GAME RESULTS
            </h1>
          </div>

          <div className="bg-gradient-to-r from-slate-700/60 to-purple-700/60 backdrop-blur-xl rounded-2xl p-4 border border-slate-500/30 shadow-lg">
            <div className="text-center mb-4">
              <div className="text-4xl mb-2">
                {isDraw ? '🤝' : (isWinner ? '🎉' : '😔')}
              </div>
              <h2 className="text-xl font-black text-white mb-2">
                {isDraw ? 'IT\'S A DRAW!' : (isWinner ? 'YOU WON!' : 'Better luck next time!')}
              </h2>
              <p className="text-blue-200 text-sm">
                {isDraw 
                  ? 'Both players performed equally well!' 
                  : (isWinner 
                    ? 'Congratulations! You earned experience points!' 
                    : 'Keep practicing to improve your skills!'
                  )
                }
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="text-center">
                <div className="text-blue-200 font-bold text-sm">Your Score</div>
                <div className="text-white text-xl font-black">{playerScore}</div>
              </div>
              <div className="text-center">
                <div className="text-emerald-200 font-bold text-sm">Correct Answers</div>
                <div className="text-white text-xl font-black">{playerCorrectAnswers}/{roomDetails.number_of_questions}</div>
              </div>
            </div>

            <div className="text-center mb-4">
              <div className="text-purple-200 font-bold text-sm">Experience Earned</div>
              <div className="text-white text-xl font-black">
                {isDraw ? 25 : (isWinner ? 50 : 10)} XP
              </div>
            </div>

            <div className="text-center">
              <button
                onClick={() => navigate('/student/practice/pvp')}
                className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl font-black text-lg transition-all duration-500 transform hover:scale-105 shadow-lg hover:shadow-xl"
              >
                🏠 Back to PVP Arena
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Countdown overlay
  if (countdown !== null) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-800 p-4 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-6xl font-black text-amber-400 animate-pulse mb-4">
            {countdown}
          </h1>
          <h2 className="text-xl font-bold text-white">
            Get Ready!
          </h2>
        </div>
      </div>
    );
  }

  // Game in progress
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-800 p-4">
      {/* Compact Header */}
      <div className="text-center mb-6">
        <h1 className="text-3xl font-black text-white mb-3 drop-shadow-lg">
          ⚔️ BATTLE IN PROGRESS
        </h1>
        <div className="bg-gradient-to-r from-slate-700/60 to-purple-700/60 backdrop-blur-xl rounded-2xl p-4 border border-slate-500/30 shadow-lg">
          <div className="text-lg font-bold text-blue-200">Room: {roomDetails.room_id}</div>
          <div className="text-white text-sm mt-1">
            Q{currentQuestionIndex + 1} of {roomDetails.number_of_questions}
          </div>
          {/* Compact Difficulty Indicator */}
          <div className="mt-2">
            {roomDetails.difficulty_level === 'easy' && (
              <span className="inline-flex items-center space-x-1 bg-emerald-500/20 rounded-full px-3 py-1 text-xs border border-emerald-400/40">
                <span>🟢</span>
                <span className="text-emerald-200 font-medium">Easy</span>
              </span>
            )}
            {roomDetails.difficulty_level === 'medium' && (
              <span className="inline-flex items-center space-x-1 bg-amber-500/20 rounded-full px-3 py-1 text-xs border border-amber-400/40">
                <span>🟡</span>
                <span className="text-amber-200 font-medium">Medium</span>
              </span>
            )}
            {roomDetails.difficulty_level === 'hard' && (
              <span className="inline-flex items-center space-x-1 bg-orange-500/20 rounded-full px-3 py-1 text-xs border border-orange-400/40">
                <span>🟠</span>
                <span className="text-orange-200 font-medium">Hard</span>
              </span>
            )}
            {roomDetails.difficulty_level === 'expert' && (
              <span className="inline-flex items-center space-x-1 bg-red-500/20 rounded-full px-3 py-1 text-xs border border-red-400/40">
                <span>🔴</span>
                <span className="text-red-200 font-medium">Expert</span>
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Compact Game Stats - Single Row */}
      <div className="mb-6">
        <div className="bg-gradient-to-r from-slate-700/60 to-purple-700/60 backdrop-blur-xl rounded-2xl p-4 border border-slate-500/30 shadow-lg">
          <div className="flex justify-between items-center text-center">
            <div className="flex-1">
              <div className="text-blue-200 text-xs font-bold mb-1">Score</div>
              <div className="text-white text-2xl font-black">{playerScore}</div>
            </div>
            <div className="flex-1">
              <div className="text-emerald-200 text-xs font-bold mb-1">Correct</div>
              <div className="text-white text-2xl font-black">{playerCorrectAnswers}</div>
            </div>
            <div className="flex-1">
              <div className="text-amber-200 text-xs font-bold mb-1">Time</div>
              <div className="text-white text-2xl font-black">{timeLeft}s</div>
            </div>
            <div className="flex-1">
              <div className="text-purple-200 text-xs font-bold mb-1">Progress</div>
              <div className="text-white text-2xl font-black">{Math.round(((currentQuestionIndex + 1) / roomDetails.number_of_questions) * 100)}%</div>
            </div>
          </div>
        </div>
      </div>

      {/* Compact Real-time Leaderboard */}
      <div className="mb-6">
        <div className="bg-gradient-to-r from-slate-700/60 to-purple-700/60 backdrop-blur-xl rounded-2xl p-4 border border-slate-500/30 shadow-lg">
          <div className="text-center mb-3">
            <h3 className="text-lg font-black text-white">🏆 LIVE LEADERBOARD</h3>
          </div>
          
          <div className="space-y-3">
            {roomDetails.players
              .sort((a, b) => {
                // Sort by correct answers first, then by score
                if (a.correct_answers !== b.correct_answers) {
                  return b.correct_answers - a.correct_answers;
                }
                return b.score - a.score;
              })
              .map((player, index) => {
                const isCurrentUser = player.player.userId === userId;
                const isLeading = index === 0;
                
                return (
                  <div 
                    key={player.player.userId}
                    className={`flex items-center justify-between p-3 rounded-xl transition-all duration-300 ${
                      isCurrentUser 
                        ? 'bg-gradient-to-r from-blue-500/20 to-purple-500/20 border border-blue-400/50 shadow-md' 
                        : 'bg-gradient-to-r from-slate-600/30 to-purple-600/30 border border-slate-500/40'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <div className={`w-7 h-7 rounded-full flex items-center justify-center font-black text-sm ${
                        isLeading 
                          ? 'bg-gradient-to-r from-amber-400 to-orange-400 text-white shadow-lg' 
                          : 'bg-gradient-to-r from-slate-500 to-purple-500 text-white'
                      }`}>
                        {index + 1}
                      </div>
                      <div>
                        <div className={`font-bold text-sm ${
                          isCurrentUser ? 'text-blue-200' : 'text-white'
                        }`}>
                          {player.player.firstName}
                          {isCurrentUser && ' (You)'}
                        </div>
                        <div className="text-xs text-slate-300">
                          {isLeading ? '🥇 Leading' : 'Fighting'}
                        </div>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <div className="text-white font-black text-sm">
                        {player.correct_answers}/{roomDetails.number_of_questions}
                      </div>
                      <div className="text-xs text-slate-300">
                        Score: {player.score}
                      </div>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      </div>

      {/* Question - Compact */}
      {currentQuestion && (
        <div className="mb-6">
          <div className="bg-gradient-to-r from-slate-700/60 to-purple-700/60 backdrop-blur-xl rounded-2xl p-6 border border-slate-500/30 shadow-lg">
            <div className="text-center mb-6">
              <h2 className="text-3xl font-black text-white leading-tight">
                {currentQuestion.question}
              </h2>
            </div>

            <div className="space-y-4">
              {currentQuestion.options.map((option, index) => (
                <button
                  key={index}
                  onClick={() => handleAnswerSelect(option)}
                  className={`w-full p-4 rounded-xl font-bold text-lg transition-all duration-300 transform hover:scale-102 ${
                    selectedAnswer === option
                      ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-lg border-4 border-emerald-400'
                      : 'bg-gradient-to-r from-slate-600/40 to-purple-600/40 text-white border border-slate-500/50 hover:border-slate-400/60 hover:bg-gradient-to-r hover:from-slate-600/50 hover:to-purple-600/50'
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>

            <div className="text-center mt-6">
              <button
                onClick={handleSubmitAnswer}
                disabled={!selectedAnswer}
                className="px-8 py-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl font-black text-lg transition-all duration-500 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl"
              >
                {selectedAnswer ? 'Submit Answer' : 'Select an Answer'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PvPGamePage;
