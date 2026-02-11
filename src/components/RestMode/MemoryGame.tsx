import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { RotateCcw, Trophy, OctagonAlert, CircleAlert, TriangleAlert, Ban, ArrowUp, ArrowRight, Fuel, ParkingSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';

const ICONS = [OctagonAlert, CircleAlert, TriangleAlert, Ban, ArrowUp, ArrowRight, Fuel, ParkingSquare];

interface Card {
  id: number;
  iconIndex: number;
  flipped: boolean;
  matched: boolean;
}

const createDeck = (): Card[] => {
  const pairs = ICONS.slice(0, 6);
  const cards: Card[] = [];
  pairs.forEach((_, i) => {
    cards.push({ id: i * 2, iconIndex: i, flipped: false, matched: false });
    cards.push({ id: i * 2 + 1, iconIndex: i, flipped: false, matched: false });
  });
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return cards;
};

const MemoryGame: React.FC = () => {
  const [cards, setCards] = useState<Card[]>(createDeck);
  const [selected, setSelected] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [locked, setLocked] = useState(false);
  const won = cards.every(c => c.matched);

  const handleFlip = useCallback((index: number) => {
    if (locked || cards[index].flipped || cards[index].matched || selected.length >= 2) return;

    const next = [...cards];
    next[index] = { ...next[index], flipped: true };
    setCards(next);
    setSelected(prev => [...prev, index]);
  }, [cards, locked, selected]);

  useEffect(() => {
    if (selected.length === 2) {
      setMoves(m => m + 1);
      const [a, b] = selected;
      if (cards[a].iconIndex === cards[b].iconIndex) {
        setCards(prev => prev.map((c, i) => (i === a || i === b) ? { ...c, matched: true } : c));
        setSelected([]);
      } else {
        setLocked(true);
        setTimeout(() => {
          setCards(prev => prev.map((c, i) => (i === a || i === b) ? { ...c, flipped: false } : c));
          setSelected([]);
          setLocked(false);
        }, 800);
      }
    }
  }, [selected, cards]);

  const reset = () => { setCards(createDeck()); setSelected([]); setMoves(0); setLocked(false); };

  return (
    <div className="bg-white/85 backdrop-blur-sm rounded-xl p-4 shadow-sm border border-emerald-100">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-slate-800 text-sm">Jogo da Memória</h3>
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400">{moves} tentativas</span>
          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={reset}>
            <RotateCcw className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      {won && (
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="flex items-center gap-2 bg-emerald-50 text-emerald-700 rounded-lg p-2 mb-3 text-xs font-medium">
          <Trophy className="h-4 w-4" /> Parabéns! Completou em {moves} tentativas!
        </motion.div>
      )}

      <div className="grid grid-cols-4 gap-2 max-w-[260px] mx-auto">
        {cards.map((card, index) => {
          const Icon = ICONS[card.iconIndex];
          return (
            <motion.button
              key={card.id}
              onClick={() => handleFlip(index)}
              className={`aspect-square rounded-lg flex items-center justify-center transition-colors ${
                card.flipped || card.matched
                  ? 'bg-emerald-100 text-emerald-700'
                  : 'bg-slate-200 hover:bg-slate-300 text-transparent'
              } ${card.matched ? 'opacity-60' : ''}`}
              whileTap={{ scale: 0.9 }}
            >
              {(card.flipped || card.matched) ? <Icon className="h-5 w-5" /> : <span className="text-lg">?</span>}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
};

export default MemoryGame;
