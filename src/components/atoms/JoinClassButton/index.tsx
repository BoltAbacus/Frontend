import { FC, useState } from 'react';

export interface JoinClassButtonProps {
  classLink?: string;
}

const JoinClassButton: FC<JoinClassButtonProps> = ({ classLink }) => {
  const [showJoinModal, setShowJoinModal] = useState(false);

  const handleJoinClass = () => {
    if (classLink) {
      window.open(classLink, '_blank');
    } else {
      setShowJoinModal(true);
    }
  };

  return (
    <>
      <button
        onClick={handleJoinClass}
        className="bg-gradient-to-r from-green-400 to-emerald-400 text-black font-bold py-3 px-6 rounded-xl hover:from-green-300 hover:to-emerald-300 transition-all duration-300 shadow-lg hover:shadow-xl"
      >
        🎓 Join Class
      </button>

      {/* Join Class Modal */}
      {showJoinModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-[#080808] backdrop-blur-xl text-white p-8 rounded-2xl border border-gold/50 shadow-2xl max-w-md w-full mx-4">
            <h3 className="text-2xl font-bold mb-4">Join Class</h3>
            <p className="text-gray-300 mb-6">
              No class link available at the moment. Please check with your teacher or try again later.
            </p>
            
            <div className="flex space-x-4">
              <button
                onClick={() => setShowJoinModal(false)}
                className="flex-1 bg-gray-600 hover:bg-gray-500 text-white font-bold py-2 px-4 rounded-xl transition-colors"
              >
                Close
              </button>
              <button
                onClick={() => {
                  setShowJoinModal(false);
                  // You can add logic to request class link here
                }}
                className="flex-1 bg-gold hover:bg-yellow-300 text-black font-bold py-2 px-4 rounded-xl transition-colors"
              >
                Request Link
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default JoinClassButton; 