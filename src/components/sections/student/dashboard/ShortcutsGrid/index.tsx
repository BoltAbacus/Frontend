import { FC } from 'react';
import { Link } from 'react-router-dom';

export interface ShortcutsGridProps {}

const ShortcutsGrid: FC<ShortcutsGridProps> = () => {
  const shortcuts = [
    {
      id: 1,
      title: 'Practice Mode',
      description: 'Sharpen your skills',
      icon: '⚡',
      color: 'from-yellow-400 to-orange-400',
      link: '/student/practice',
      bgColor: 'from-yellow-500/20 to-orange-500/20'
    },
    {
      id: 2,
      title: 'PVP Battles',
      description: 'Compete with friends',
      icon: '⚔️',
      color: 'from-red-400 to-pink-400',
      link: '/student/practice/pvp',
      bgColor: 'from-red-500/20 to-pink-500/20'
    },
    {
      id: 3,
      title: 'Virtual Abacus',
      description: 'Interactive learning',
      icon: '🧮',
      color: 'from-blue-400 to-purple-400',
      link: '/student/virtual-abacus',
      bgColor: 'from-blue-500/20 to-purple-500/20'
    },
    {
      id: 4,
      title: 'Progress Report',
      description: 'Track your growth',
      icon: '📊',
      color: 'from-green-400 to-emerald-400',
      link: '/student/progress',
      bgColor: 'from-green-500/20 to-emerald-500/20'
    },
    {
      id: 5,
      title: 'Leaderboard',
      description: 'See rankings',
      icon: '🏆',
      color: 'from-purple-400 to-indigo-400',
      link: '/student/leaderboard',
      bgColor: 'from-purple-500/20 to-indigo-500/20'
    },
    {
      id: 6,
      title: 'Roadmap',
      description: 'Learning path',
      icon: '🗺️',
      color: 'from-indigo-400 to-blue-400',
      link: '/student/roadmap',
      bgColor: 'from-indigo-500/20 to-blue-500/20'
    }
  ];

  return (
    <div>
      <h2 className="text-3xl font-bold mb-8 flex items-center text-white">
        <span className="mr-3 text-3xl">📂</span>
        Quick Access
      </h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {shortcuts.map((shortcut) => (
          <Link
            key={shortcut.id}
            to={shortcut.link}
            className="group relative overflow-hidden"
          >
            <div className={`bg-gradient-to-br ${shortcut.bgColor} backdrop-blur-xl p-6 rounded-2xl border border-gold/40 ring-1 ring-white/5 shadow-xl transition-all duration-500 hover:border-gold hover:shadow-[0_0_40px_rgba(255,186,8,0.25)] hover:scale-105 group relative overflow-hidden`}>
              {/* Glassmorphism overlay on hover */}
              <div className="absolute inset-0 bg-gradient-to-br from-black/20 via-transparent to-[#FFD700]/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl"></div>
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#FFD700]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 animate-pulse rounded-2xl"></div>
              
              <div className="relative z-10">
                <div className={`w-16 h-16 bg-gradient-to-r ${shortcut.color} rounded-2xl flex items-center justify-center text-3xl mb-4 shadow-lg`}>
                  {shortcut.icon}
                </div>
                
                <h3 className="text-xl font-bold text-white mb-2 group-hover:text-yellow-300 transition-colors">
                  {shortcut.title}
                </h3>
                
                <p className="text-gray-300 text-sm group-hover:text-gray-200 transition-colors">
                  {shortcut.description}
                </p>
                
                <div className="mt-4 flex items-center text-yellow-400 opacity-0 group-hover:opacity-100 transition-all duration-300">
                  <span className="text-sm font-semibold">Go to</span>
                  <span className="ml-2 text-lg">→</span>
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default ShortcutsGrid; 