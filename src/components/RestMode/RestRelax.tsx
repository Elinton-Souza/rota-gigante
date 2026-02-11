import React from 'react';
import { Gamepad2 } from 'lucide-react';
import SlidingPuzzle from './SlidingPuzzle';
import MemoryGame from './MemoryGame';

const RestRelax: React.FC = () => {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-2">
        <Gamepad2 className="h-5 w-5 text-violet-600" />
        <h2 className="text-lg font-bold text-slate-800">Área Relax</h2>
      </div>
      <p className="text-xs text-slate-500 -mt-2 mb-3">Jogos simples pra relaxar na parada</p>
      <SlidingPuzzle />
      <MemoryGame />
    </div>
  );
};

export default RestRelax;
