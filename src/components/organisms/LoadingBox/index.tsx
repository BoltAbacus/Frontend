import { FC } from 'react';

export interface LoadingBoxProps {}

const LoadingBox: FC<LoadingBoxProps> = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-[#080808] backdrop-blur-xl text-white p-8 rounded-2xl border border-gold/50 shadow-2xl shadow-black/50 relative overflow-hidden">
        {/* Animated background elements */}
        <div className="absolute inset-0 bg-gradient-to-r from-gold/5 via-transparent to-lightGold/5 animate-pulse"></div>
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-gold via-lightGold to-gold"></div>
        
        <div className="relative z-10 text-center">
          <div className="text-6xl mb-4 animate-spin">⚡</div>
          <h1 className="text-2xl font-bold text-white mb-4">Loading...</h1>
          <p className="text-gray-300 mb-6">Please wait while we prepare your dashboard</p>
          
          {/* Loading spinner */}
          <div className="flex justify-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gold"></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoadingBox;
