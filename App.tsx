
import React, { useState, useCallback, useEffect, useRef } from 'react';
import { GameState, Comment } from './types';
import GameEngine from './components/GameEngine';
import UIOverlay from './components/UIOverlay';
import { getAICommentary } from './services/geminiService';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(GameState.START);
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [highScore, setHighScore] = useState(0);
  const [aiComment, setAiComment] = useState<Comment>({ text: "Initializing cyber-link...", timestamp: Date.now() });

  const fetchCommentary = useCallback(async (event: 'START' | 'LEVEL_UP' | 'GAME_OVER' | 'BLOCK_STREAK') => {
    const text = await getAICommentary(event, score, level);
    setAiComment({ text, timestamp: Date.now() });
  }, [score, level]);

  const startGame = () => {
    setGameState(GameState.PLAYING);
    setScore(0);
    setLevel(1);
    fetchCommentary('START');
  };

  const handleGameOver = () => {
    setGameState(GameState.GAME_OVER);
    if (score > highScore) setHighScore(score);
    fetchCommentary('GAME_OVER');
  };

  const handleLevelUp = () => {
    setLevel(prev => prev + 1);
    fetchCommentary('LEVEL_UP');
  };

  const handleScoreUpdate = (increment: number) => {
    setScore(prev => prev + increment);
  };

  return (
    <div className="relative w-full h-screen flex items-center justify-center bg-[#050010] overflow-hidden select-none">
      {/* Background Grid */}
      <div className="absolute inset-0 z-0 opacity-20" style={{ 
        backgroundImage: 'linear-gradient(#00f6ff 1px, transparent 1px), linear-gradient(90deg, #00f6ff 1px, transparent 1px)',
        backgroundSize: '40px 40px'
      }} />

      <main className="relative z-10 w-full max-w-[500px] h-[90vh] md:h-[800px] bg-black/40 border-2 border-[#00f6ff] shadow-[0_0_30px_rgba(0,246,255,0.2)] rounded-lg flex flex-col overflow-hidden">
        {/* Top HUD */}
        <div className="flex justify-between items-center p-4 bg-[#00f6ff]/10 border-b border-[#00f6ff]/30 text-[#00f6ff] font-orbitron text-sm">
          <div>LEVEL: <span className="text-white">{level}</span></div>
          <div className="text-lg">CORE: <span className="text-white">{score.toLocaleString()}</span></div>
          <div>HIGH: <span className="text-white">{highScore.toLocaleString()}</span></div>
        </div>

        {/* AI Commentator Box */}
        <div className="px-4 py-2 bg-black/60 text-[#ff007a] italic text-sm min-h-[40px] border-b border-[#ff007a]/30 flex items-center">
          <span className="mr-2 font-bold animate-pulse text-xs">[NEON]:</span>
          <span key={aiComment.timestamp} className="animate-in fade-in slide-in-from-left duration-500">
            {aiComment.text}
          </span>
        </div>

        <div className="flex-1 relative overflow-hidden bg-black/20">
          <GameEngine 
            gameState={gameState} 
            level={level}
            onGameOver={handleGameOver}
            onLevelUp={handleLevelUp}
            onScore={handleScoreUpdate}
            onStreak={() => fetchCommentary('BLOCK_STREAK')}
          />
          
          <UIOverlay 
            gameState={gameState} 
            score={score} 
            level={level} 
            onStart={startGame} 
          />
        </div>
      </main>

      {/* Footer / Info */}
      <div className="absolute bottom-4 text-[#00f6ff]/40 text-xs font-orbitron uppercase tracking-widest">
        Cyber-Link Alpha v2.1.84 | Powered by Gemini
      </div>
    </div>
  );
};

export default App;
