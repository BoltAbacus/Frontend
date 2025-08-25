import { FC } from 'react';
import { Link } from 'react-router-dom';

export interface ErrorBoxProps {
  error: string;
  fallBackLink: string;
  fallBackAction: string;
}

const ErrorBox: FC<ErrorBoxProps> = ({ error, fallBackLink, fallBackAction }) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-[#080808] backdrop-blur-xl text-white p-8 rounded-2xl border border-red-400/50 shadow-2xl shadow-black/50 relative overflow-hidden">
        {/* Animated background elements */}
        <div className="absolute inset-0 bg-gradient-to-r from-red-500/5 via-transparent to-pink-500/5 animate-pulse"></div>
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-red-400 via-pink-500 to-red-500"></div>
        
        <div className="relative z-10 text-center">
          <div className="text-6xl mb-4">❌</div>
          <h1 className="text-2xl font-bold text-white mb-4">Oops! Something went wrong</h1>
          <p className="text-gray-300 mb-6">{error}</p>
          
          <Link
            to={fallBackLink}
            className="inline-block bg-gradient-to-r from-red-400 to-pink-400 text-white font-bold py-3 px-6 rounded-xl hover:from-red-300 hover:to-pink-300 transition-all duration-300 shadow-lg hover:shadow-xl"
          >
            {fallBackAction}
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ErrorBox;
