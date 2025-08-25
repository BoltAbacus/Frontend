import { FC, useEffect, useState } from 'react';
import { isAxiosError } from 'axios';
import { Link } from 'react-router-dom';

import SeoComponent from '@components/atoms/SeoComponent';
import ErrorBox from '@components/organisms/ErrorBox';
import LoadingBox from '@components/organisms/LoadingBox';
import JoinClassButton from '@components/atoms/JoinClassButton';
import TodoListSection from '@components/sections/student/dashboard/TodoListSection';
import SessionsBar from '@components/atoms/SessionsBar';
import BoltGoalsSection from '@components/sections/student/dashboard/BoltGoalsSection';
import ShortcutsGrid from '@components/sections/student/dashboard/ShortcutsGrid';
import WeeklyStatsSection from '@components/sections/student/dashboard/WeeklyStatsSection';
import AchievementsSection from '@components/sections/student/dashboard/AchievementsSection';

import { useAuthStore } from '@store/authStore';
import { useStreakStore } from '@store/streakStore';
import { useExperienceStore } from '@store/experienceStore';
import { ERRORS, MESSAGES } from '@constants/app';
import { LOGIN_PAGE, STUDENT_DASHBOARD } from '@constants/routes';

export interface StudentDashboardPageProps {}

const StudentDashboardPage: FC<StudentDashboardPageProps> = () => {
  const authToken = useAuthStore((state) => state.authToken);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const user = useAuthStore((state) => state.user);

  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState<string | null>(null);
  const [fallBackLink, setFallBackLink] = useState<string>(STUDENT_DASHBOARD);
  const [fallBackAction, setFallBackAction] = useState<string>(
    MESSAGES.TRY_AGAIN
  );

  const [currentLevel, setCurrentLevel] = useState<number>(1);
  const [classLink, setClassLink] = useState<string>();
  const [progress, setProgress] = useState<any>({});
  const [dashboardData, setDashboardData] = useState<any>(null);
  
  const { incrementStreak, currentStreak } = useStreakStore();
  const { experiencePoints, level, syncWithBackend } = useExperienceStore();

  useEffect(() => {
    let intervalId: NodeJS.Timeout | null = null;
    let isMounted = true;
    
    const getDashboardData = async () => {
      if (isAuthenticated) {
        try {
          // Sync experience data
          await syncWithBackend();
          
          // Set current level from experience store
          setCurrentLevel(level);
          
          // Mock progress data for now (we can implement real backend later)
          setProgress({
            [level]: Math.min((experiencePoints % 100) / 100, 0.95) // Progress to next level
          });
          
          // Mock dashboard data
          setDashboardData({
            levelId: level,
            practiceStats: {
              totalSessions: Math.floor(experiencePoints / 50) + 1,
              totalTime: Math.floor(experiencePoints / 10) * 60, // Convert to seconds
              totalProblemsSolved: Math.floor(experiencePoints / 5),
              totalQuestionsAttempted: Math.floor(experiencePoints / 3),
              averageTimePerSession: 300, // 5 minutes
              averageProblemsPerSession: 10,
              recentSessions: Math.min(5, Math.floor(experiencePoints / 50)),
              practiceSessions: []
            }
          });
          
          setApiError(null);
          
          // Only increment streak if this is the first visit today
          incrementStreak();
          
        } catch (error) {
          if (isAxiosError(error)) {
            const status = error.response?.status;
            if (status === 401) {
              setApiError(
                error.response?.data?.error ||
                  error.response?.data?.message ||
                  ERRORS.SERVER_ERROR
              );
              setFallBackLink(LOGIN_PAGE);
              setFallBackAction(MESSAGES.LOGIN_AGAIN);
            } else {
              setApiError(
                error.response?.data?.error ||
                  error.response?.data?.message ||
                  ERRORS.SERVER_ERROR
              );
            }
          } else {
            setApiError(ERRORS.SERVER_ERROR);
          }
        } finally {
          if (isMounted) {
            setLoading(false);
          }
        }
      } else {
        setLoading(false);
      }
    };

    getDashboardData();

    // Set up interval for real-time updates (every 30 seconds)
    intervalId = setInterval(() => {
      if (isAuthenticated && !loading) {
        getDashboardData();
      }
    }, 30000);

    return () => {
      isMounted = false;
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [isAuthenticated, authToken, incrementStreak, syncWithBackend, experiencePoints, level]);

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white mb-4">Please log in to access your dashboard</h1>
          <Link
            to={LOGIN_PAGE}
            className="inline-block bg-yellow-400 hover:bg-yellow-300 text-black font-bold py-3 px-6 rounded-xl transition-colors duration-200"
          >
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900">
      <SeoComponent
        title="Student Dashboard | BoltAbacus"
        description="Track your progress, view achievements, and continue your learning journey"
        keywords="student dashboard, progress tracking, achievements, learning"
      />
      
      <div className="container mx-auto px-4 py-8">
        {loading ? (
          <LoadingBox />
        ) : apiError ? (
          <ErrorBox
            error={apiError}
            fallBackLink={fallBackLink}
            fallBackAction={fallBackAction}
          />
        ) : (
          <>
            {/* 🎯 WELCOME & PROGRESS SECTION */}
            <div className="bg-[#080808] hover:bg-[#1b1b1b] transition-colors backdrop-blur-xl text-white p-8 rounded-2xl border border-gold/50 shadow-2xl shadow-black/50 relative overflow-hidden mb-8">
              {/* Animated background elements */}
              <div className="absolute inset-0 bg-gradient-to-r from-gold/5 via-transparent to-lightGold/5 animate-pulse"></div>
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-gold via-lightGold to-gold"></div>
              
              <div className="relative z-10">
                <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-6">
                  <div className="flex-1">
                    <h1 className="text-4xl font-black text-white mb-2">
                      Welcome back, {user?.firstName || 'Student'}! 👋
                    </h1>
                    <p className="text-xl text-yellow-200 font-semibold mb-4">
                      You're currently in Level {currentLevel} • {experiencePoints} XP
                    </p>
                    
                    {/* Progress Bar */}
                    <div className="w-full bg-[#1a1a1a] rounded-full h-4 mb-4 overflow-hidden">
                      <div 
                        className="bg-gradient-to-r from-yellow-400 to-orange-400 h-full rounded-full transition-all duration-1000 ease-out"
                        style={{ width: `${Math.max((progress[currentLevel] || 0) * 100, 5)}%` }}
                      ></div>
                    </div>
                    
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-white/70 font-medium">
                        {Math.round(Math.max((progress[currentLevel] || 0) * 100, 5))}% to next level
                      </span>
                      <Link
                        to={`/student/practice`}
                        className="inline-block bg-[#080808]/80 hover:bg-[#191919] text-white font-bold py-2 px-4 rounded-xl border border-gold/50 ring-1 ring-white/5 shadow-[0_8px_20px_rgba(0,0,0,0.45)] transition-colors duration-200 backdrop-blur-md"
                      >
                        ⚡ Resume Learning
                      </Link>
                    </div>
                  </div>
                  
                  {/* Join Class Button */}
                  <div className="mt-4 lg:mt-0 lg:ml-6">
                    <JoinClassButton classLink={classLink} />
                  </div>
                </div>
              </div>
            </div>
            
            {/* 🧠 DASHBOARD OVERVIEW */}
            <div className="bg-[#080808] hover:bg-[#1b1b1b] transition-colors backdrop-blur-xl text-white p-8 rounded-2xl border border-gold/50 shadow-2xl shadow-black/50 relative overflow-hidden mb-8">
              {/* Animated background elements */}
              <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 via-transparent to-purple-500/5 animate-pulse"></div>
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-400 via-purple-500 to-indigo-500"></div>
              
              <div className="relative z-10">
                <h2 className="text-3xl font-bold mb-8 flex items-center text-white">
                  <span className="mr-3 text-3xl">🧠</span>
                  Dashboard Overview
                </h2>
                
                {/* 3x1 Grid Layout */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-[#080808]/80 hover:bg-[#191919] backdrop-blur-xl p-6 rounded-2xl border border-gold/40 ring-1 ring-white/5 shadow-xl transition-all duration-500 hover:border-gold hover:shadow-[0_0_40px_rgba(255,186,8,0.25)] hover:scale-105 group relative overflow-hidden">
                    {/* Glassmorphism overlay on hover */}
                    <div className="absolute inset-0 bg-gradient-to-br from-black/20 via-transparent to-[#FFD700]/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl"></div>
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#FFD700]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 animate-pulse rounded-2xl"></div>
                    <div className="relative z-10">
                      <SessionsBar sessionsCompleted={dashboardData?.practiceStats?.recentSessions || 0} totalSessions={5} />
                    </div>
                  </div>
                  <div className="bg-[#080808]/80 hover:bg-[#191919] backdrop-blur-xl p-6 rounded-2xl border border-gold/40 ring-1 ring-white/5 shadow-xl transition-all duration-500 hover:border-gold hover:shadow-[0_0_40px_rgba(255,186,8,0.25)] hover:scale-105 group relative overflow-hidden">
                    {/* Glassmorphism overlay on hover */}
                    <div className="absolute inset-0 bg-gradient-to-br from-black/20 via-transparent to-[#FFD700]/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl"></div>
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#FFD700]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 animate-pulse rounded-2xl"></div>
                    <div className="relative z-10">
                      <BoltGoalsSection 
                        sessionsCompleted={dashboardData?.practiceStats?.recentSessions || 0}
                        totalSessions={5}
                      />
                    </div>
                  </div>
                  <div className="bg-[#080808]/80 hover:bg-[#191919] backdrop-blur-xl p-6 rounded-2xl border border-gold/40 ring-1 ring-white/5 shadow-xl transition-all duration-500 hover:border-gold hover:shadow-[0_0_40px_rgba(255,186,8,0.25)] hover:scale-105 group relative overflow-hidden">
                    {/* Glassmorphism overlay on hover */}
                    <div className="absolute inset-0 bg-gradient-to-br from-black/20 via-transparent to-[#FFD700]/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl"></div>
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#FFD700]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 animate-pulse rounded-2xl"></div>
                    <div className="relative z-10">
                      <TodoListSection />
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            {/* 📂 SHORTCUTS GRID */}
            <div className="bg-[#080808] hover:bg-[#1b1b1b] transition-colors backdrop-blur-xl text-white p-8 rounded-2xl border border-gold/50 shadow-2xl shadow-black/50 relative overflow-hidden mb-8">
              {/* Animated background elements */}
              <div className="absolute inset-0 bg-gradient-to-r from-green-500/5 via-transparent to-blue-500/5 animate-pulse"></div>
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-green-400 via-blue-500 to-purple-500"></div>
              
              <div className="relative z-10">
                <ShortcutsGrid />
              </div>
            </div>
            
            {/* 🏆 THIS WEEK'S POWER & LIGHTNING ACHIEVEMENTS (2x1 Layout) */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-[#080808] hover:bg-[#1b1b1b] transition-colors backdrop-blur-xl text-white p-8 rounded-2xl border border-gold/50 shadow-2xl shadow-black/50 relative overflow-hidden">
                {/* Animated background elements */}
                <div className="absolute inset-0 bg-gradient-to-r from-purple-500/5 via-transparent to-pink-500/5 animate-pulse"></div>
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-400 via-pink-500 to-red-500"></div>
                
                <div className="relative z-10">
                  <WeeklyStatsSection
                    sessions={dashboardData?.practiceStats?.totalSessions || 0}
                    accuracy={
                      dashboardData?.practiceStats?.totalQuestionsAttempted > 0
                        ? Math.round((dashboardData.practiceStats.totalProblemsSolved / dashboardData.practiceStats.totalQuestionsAttempted) * 100)
                        : 0
                    }
                    timeSpent={(() => {
                      const totalSeconds = dashboardData?.practiceStats?.totalPracticeTime || 0;
                      const hours = Math.floor(totalSeconds / 3600);
                      const minutes = Math.floor((totalSeconds % 3600) / 60);
                      return `${hours}h ${minutes}m`;
                    })()}
                  />
                </div>
              </div>
              <div className="bg-[#080808] hover:bg-[#1b1b1b] transition-colors backdrop-blur-xl text-white p-8 rounded-2xl border border-gold/50 shadow-2xl shadow-black/50 relative overflow-hidden">
                {/* Animated background elements */}
                <div className="absolute inset-0 bg-gradient-to-r from-yellow-500/5 via-transparent to-orange-500/5 animate-pulse"></div>
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500"></div>
                
                <div className="relative z-10">
                  <AchievementsSection />
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default StudentDashboardPage;
