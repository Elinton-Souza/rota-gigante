import React, { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { RotateCcw, Trophy } from 'lucide-react';
import { Button } from '@/components/ui/button';

const GRID_SIZE = 3;
const TOTAL = GRID_SIZE * GRID_SIZE;

const isSolvable = (tiles: number[]): boolean => {
  let inversions = 0;
  const filtered = tiles.filter(t => t !== 0);
  for (let i = 0; i < filtered.length; i++) {
    for (let j = i + 1; j < filtered.length; j++) {
      if (filtered[i] > filtered[j]) inversions++;
    }
  }
  return inversions % 2 === 0;
};

const shuffle = (): number[] => {
  let arr: number[];
  do {
    arr = Array.from({ length: TOTAL }, (_, i) => i);
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
  } while (!isSolvable(arr) || isWin(arr));
  return arr;
};

const isWin = (tiles: number[]): boolean =>
  tiles.every((t, i) => (i === TOTAL - 1 ? t === 0 : t === i + 1));

const SlidingPuzzle: React.FC = () => {
  const [tiles, setTiles] = useState<number[]>(shuffle);
  const [moves, setMoves] = useState(0);
  const won = isWin(tiles);

  const handleClick = useCallback((index: number) => {
    if (won) return;
    const emptyIndex = tiles.indexOf(0);
    const row = Math.floor(index / GRID_SIZE);
    const col = index % GRID_SIZE;
    const emptyRow = Math.floor(emptyIndex / GRID_SIZE);
    const emptyCol = emptyIndex % GRID_SIZE;

    if ((Math.abs(row - emptyRow) === 1 && col === emptyCol) ||
        (Math.abs(col - emptyCol) === 1 && row === emptyRow)) {
      const next = [...tiles];
      [next[index], next[emptyIndex]] = [next[emptyIndex], next[index]];
      setTiles(next);
      setMoves(m => m + 1);
    }
  }, [tiles, won]);

  const reset = () => { setTiles(shuffle()); setMoves(0); };

  return (
    <div className="bg-white/85 backdrop-blur-sm rounded-xl p-4 shadow-sm border border-sky-100">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-slate-800 text-sm">Quebra-Cabeça Deslizante</h3>
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400">{moves} jogadas</span>
          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={reset}>
            <RotateCcw className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      {won && (
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="flex items-center gap-2 bg-emerald-50 text-emerald-700 rounded-lg p-2 mb-3 text-xs font-medium">
          <Trophy className="h-4 w-4" /> Parabéns! Completou em {moves} jogadas!
        </motion.div>
      )}

      <div className="grid grid-cols-3 gap-1.5 aspect-square max-w-[220px] mx-auto">
        {tiles.map((tile, index) => (
          <motion.button
            key={index}
            layout
            onClick={() => handleClick(index)}
            className={`aspect-square rounded-lg text-lg font-bold flex items-center justify-center transition-colors ${
              tile === 0
                ? 'bg-transparent'
                : 'bg-sky-100 text-sky-700 hover:bg-sky-200 active:bg-sky-300 shadow-sm'
            }`}
            whileTap={tile !== 0 ? { scale: 0.95 } : undefined}
          >
            {tile !== 0 ? tile : ''}
          </motion.button>
        ))}
      </div>
    </div>
  );
};

export default SlidingPuzzle;
