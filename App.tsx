
import React, { useState, useEffect } from 'react';
import { Subject, Challenge, GameState, UserStats } from './types';
import { generateChallenge, generateBadgeImage } from './services/gemini';
import SubjectCard from './components/SubjectCard';
import LiveOllie from './components/LiveOllie';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>('HOME');
  const [currentSubject, setCurrentSubject] = useState<Subject | null>(null);
  const [currentChallenge, setCurrentChallenge] = useState<Challenge | null>(null);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error', message: string } | null>(null);
  const [rewardImage, setRewardImage] = useState<string | null>(null);
  
  const [stats, setStats] = useState<UserStats>({
    points: 0,
    badges: [],
    level: 1
  });

  const handleStartQuiz = async (subject: Subject) => {
    setLoading(true);
    setCurrentSubject(subject);
    try {
      const challenge = await generateChallenge(subject, stats.level);
      setCurrentChallenge(challenge);
      setGameState('QUIZ');
      setFeedback(null);
    } catch (err) {
      alert("Oops! Ollie is napping. Let's try again!");
    } finally {
      setLoading(false);
    }
  };

  const handleAnswer = async (answer: string) => {
    if (!currentChallenge) return;

    if (answer === currentChallenge.correctAnswer) {
      const newPoints = stats.points + 10;
      const oldLevel = stats.level;
      const newLevel = Math.floor(newPoints / 50) + 1;
      
      setFeedback({ type: 'success', message: `Fantastic! ${currentChallenge.explanation}` });
      setStats(prev => ({
        ...prev,
        points: newPoints,
        level: newLevel
      }));

      // Handle Level Up
      if (newLevel > oldLevel) {
        setTimeout(() => setGameState('LEVEL_UP'), 1500);
        return;
      }

      // Handle Badge Reward (every 100 points)
      if (newPoints % 100 === 0 && newPoints > 0) {
        setLoading(true);
        const badge = await generateBadgeImage(currentSubject!);
        setRewardImage(badge);
        setGameState('REWARD');
        setLoading(false);
      }
    } else {
      setFeedback({ type: 'error', message: `Not quite! ${currentChallenge.hint}` });
    }
  };

  const nextChallenge = async () => {
    if (!currentSubject) return;
    setLoading(true);
    setFeedback(null);
    try {
      const challenge = await generateChallenge(currentSubject, stats.level);
      setCurrentChallenge(challenge);
    } finally {
      setLoading(false);
    }
  };

  const renderHome = () => (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <header className="text-center mb-16 space-y-4">
        <div className="text-8xl bouncing inline-block">🦉</div>
        <h1 className="text-6xl font-extrabold text-sky-600 drop-shadow-sm">Ollie's Learning Odyssey</h1>
        <p className="text-2xl text-gray-500 font-medium">Ready for Level {stats.level} challenges?</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <SubjectCard 
          subject={Subject.MATH} 
          icon="🔢" 
          color="bg-orange-400" 
          onClick={() => handleStartQuiz(Subject.MATH)} 
        />
        <SubjectCard 
          subject={Subject.LANGUAGE} 
          icon="📚" 
          color="bg-purple-400" 
          onClick={() => handleStartQuiz(Subject.LANGUAGE)} 
        />
        <SubjectCard 
          subject={Subject.SCIENCE} 
          icon="🧪" 
          color="bg-green-400" 
          onClick={() => handleStartQuiz(Subject.SCIENCE)} 
        />
      </div>

      <div className="mt-16 flex justify-center">
        <button 
          onClick={() => setGameState('LIVE_CHAT')}
          className="bg-white border-4 border-sky-400 text-sky-500 px-10 py-5 rounded-full text-2xl font-bold shadow-lg hover:bg-sky-50 transition-colors flex items-center gap-4"
        >
          <span>🎙️</span> Chat with Tutor Ollie
        </button>
      </div>
      
      <div className="mt-12 text-center bg-white/50 rounded-2xl p-6 max-w-md mx-auto border-2 border-white">
        <div className="flex justify-around items-center">
          <div>
            <p className="text-gray-400 text-sm">Total Stars</p>
            <p className="text-3xl font-bold text-yellow-500">⭐ {stats.points}</p>
          </div>
          <div className="w-px h-10 bg-gray-200"></div>
          <div>
            <p className="text-gray-400 text-sm">Hero Level</p>
            <p className="text-3xl font-bold text-sky-500">{stats.level}</p>
          </div>
        </div>
      </div>
    </div>
  );

  const renderQuiz = () => (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <button 
        onClick={() => setGameState('HOME')}
        className="text-sky-500 font-bold flex items-center gap-2 mb-8 hover:underline"
      >
        ← Map
      </button>

      {currentChallenge && (
        <div className="bg-white rounded-3xl p-10 shadow-xl border-t-8 border-sky-400 relative">
          <div className="absolute -top-10 left-10 bg-sky-400 text-white px-4 py-2 rounded-xl font-bold shadow-lg">
            {currentSubject}: {currentChallenge.subTopic}
          </div>
          <div className="absolute -top-10 right-10 bg-yellow-400 text-white px-4 py-2 rounded-xl font-bold shadow-lg">
            Level {stats.level}
          </div>
          
          <h2 className="text-3xl font-bold text-gray-800 mb-8 mt-4 leading-relaxed">
            {currentChallenge.question}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {currentChallenge.options?.map((option, idx) => (
              <button
                key={idx}
                onClick={() => handleAnswer(option)}
                className="p-6 text-xl bg-gray-50 border-2 border-gray-100 rounded-2xl hover:border-sky-300 hover:bg-sky-50 transition-all text-left font-semibold text-gray-700 active:scale-95 shadow-sm"
              >
                {option}
              </button>
            ))}
          </div>

          {feedback && (
            <div className={`mt-10 p-6 rounded-2xl animate-in slide-in-from-bottom duration-300 ${
              feedback.type === 'success' ? 'bg-green-100 text-green-800 border-2 border-green-200' : 'bg-red-100 text-red-800 border-2 border-red-200'
            }`}>
              <div className="flex items-center gap-4">
                <span className="text-4xl">{feedback.type === 'success' ? '🎉' : '💡'}</span>
                <div>
                  <p className="font-bold text-lg">{feedback.type === 'success' ? 'Great Job!' : 'Not quite yet...'}</p>
                  <p>{feedback.message}</p>
                </div>
              </div>
              {feedback.type === 'success' && (
                <button 
                  onClick={nextChallenge}
                  className="mt-6 bg-green-500 text-white px-8 py-3 rounded-full font-bold hover:bg-green-600 w-full transition-colors shadow-md"
                >
                  Next Challenge!
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );

  const renderReward = () => (
    <div className="fixed inset-0 bg-sky-500 z-50 flex flex-col items-center justify-center p-8 text-center text-white">
      <h2 className="text-6xl font-black mb-4 animate-bounce">NEW BADGE!</h2>
      <p className="text-2xl mb-8 opacity-90">You are a {currentSubject} Master!</p>
      
      <div className="relative mb-12">
        <div className="absolute inset-0 bg-white/30 rounded-full blur-3xl animate-pulse"></div>
        {rewardImage && (
          <img 
            src={rewardImage} 
            alt="Badge" 
            className="w-80 h-80 rounded-full border-8 border-white shadow-2xl relative z-10"
          />
        )}
      </div>

      <button 
        onClick={() => {
          setGameState('HOME');
          setRewardImage(null);
        }}
        className="bg-white text-sky-500 px-12 py-6 rounded-full text-3xl font-black shadow-xl hover:scale-110 transition-transform active:scale-95"
      >
        AWESOME!
      </button>
    </div>
  );

  const renderLevelUp = () => (
    <div className="fixed inset-0 bg-gradient-to-br from-purple-600 to-blue-500 z-50 flex flex-col items-center justify-center p-8 text-center text-white overflow-hidden">
        <div className="absolute inset-0 overflow-hidden opacity-30">
            {Array.from({length: 20}).map((_, i) => (
                <div 
                    key={i} 
                    className="absolute animate-bounce" 
                    style={{
                        top: `${Math.random() * 100}%`,
                        left: `${Math.random() * 100}%`,
                        fontSize: `${Math.random() * 40 + 20}px`,
                        animationDelay: `${Math.random() * 2}s`
                    }}
                >✨</div>
            ))}
        </div>
        <h2 className="text-8xl font-black mb-4 drop-shadow-xl">LEVEL UP!</h2>
        <div className="text-9xl mb-8">🚀</div>
        <p className="text-4xl font-bold mb-12">You've reached Hero Level {stats.level}!</p>
        <p className="text-xl mb-12 opacity-80 max-w-md">Your brain is getting stronger! Ollie has prepared even more exciting quests for you.</p>
        <button 
            onClick={() => setGameState('HOME')}
            className="bg-yellow-400 text-yellow-900 px-16 py-8 rounded-full text-4xl font-black shadow-2xl hover:scale-105 transition-transform active:scale-95"
        >
            KEEP GOING!
        </button>
    </div>
  );

  return (
    <div className={`min-h-screen transition-colors duration-1000 ${
        stats.level > 7 ? 'bg-indigo-50' : stats.level > 3 ? 'bg-sky-50' : 'bg-emerald-50'
    } relative`}>
      {/* Dynamic Background Decor based on Level */}
      <div className="fixed top-20 left-10 text-6xl opacity-10 pointer-events-none">{stats.level > 7 ? '🪐' : '☁️'}</div>
      <div className="fixed bottom-20 right-10 text-6xl opacity-10 pointer-events-none">{stats.level > 7 ? '⭐' : '🎈'}</div>
      <div className="fixed top-1/2 right-40 text-6xl opacity-10 pointer-events-none">{stats.level > 7 ? '🛸' : '🚀'}</div>

      {loading && (
        <div className="fixed inset-0 bg-white/80 z-[60] flex flex-col items-center justify-center gap-4">
          <div className="w-24 h-24 text-8xl animate-bounce">🦉</div>
          <p className="text-2xl font-bold text-sky-600">Ollie is choosing a quest...</p>
        </div>
      )}

      <main className="relative z-10">
        {gameState === 'HOME' && renderHome()}
        {gameState === 'QUIZ' && renderQuiz()}
        {gameState === 'REWARD' && renderReward()}
        {gameState === 'LEVEL_UP' && renderLevelUp()}
        {gameState === 'LIVE_CHAT' && <LiveOllie onClose={() => setGameState('HOME')} />}
      </main>

      <footer className="fixed bottom-0 left-0 w-full bg-white border-t-2 border-gray-100 p-4 z-40">
        <div className="max-w-4xl mx-auto flex items-center gap-6">
          <div className="flex-1 bg-gray-100 h-6 rounded-full overflow-hidden shadow-inner relative">
            <div 
              className={`h-full transition-all duration-1000 ease-out ${
                  stats.level > 7 ? 'bg-purple-400' : stats.level > 3 ? 'bg-sky-400' : 'bg-emerald-400'
              }`}
              style={{ width: `${(stats.points % 50) * 2}%` }}
            ></div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-yellow-500 font-bold">⭐</span>
            <p className="text-gray-600 font-bold whitespace-nowrap">{stats.points % 50} / 50</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
