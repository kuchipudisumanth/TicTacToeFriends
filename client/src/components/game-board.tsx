import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { Room, Player } from "@shared/schema";

interface GameBoardProps {
  gameState: Room['gameState'];
  onMakeMove: (cellIndex: number) => void;
  isMovePending: boolean;
  currentPlayer: Player | null;
}

export function GameBoard({ gameState, onMakeMove, isMovePending, currentPlayer }: GameBoardProps) {
  const isGameActive = gameState?.status === 'playing';
  const isPlayerTurn = currentPlayer?.symbol === gameState?.currentPlayer;

  const handleCellClick = (cellIndex: number) => {
    if (!isGameActive || !isPlayerTurn || gameState?.board[cellIndex] || isMovePending) {
      return;
    }
    onMakeMove(cellIndex);
  };

  const getCellClassName = (cellIndex: number) => {
    const baseClass = "w-[200px] h-[200px] bg-white/5 border border-white/20 rounded-none flex items-center justify-center font-bold text-white transition-all duration-200 text-[8rem]";
    const cell = gameState?.board[cellIndex];
    
    if (cell) {
      // Cell has content
      const colorClass = cell === 'X' ? 'text-primary bg-primary/10 border-primary/30' : 'text-secondary bg-secondary/10 border-secondary/30';
      return `${baseClass} ${colorClass}`;
    } else if (isGameActive && isPlayerTurn && !isMovePending) {
      // Empty cell, can be clicked
      return `${baseClass} hover:bg-white/10 hover:border-primary hover:scale-105 active:scale-95 cursor-pointer`;
    } else {
      // Empty cell, but not clickable
      return `${baseClass} opacity-50 cursor-not-allowed`;
    }
  };

  return (
    <Card className="glassmorphism">
      <CardContent className="p-8">
        <div className="grid grid-cols-3 gap-[10px] w-[620px] h-[620px] mx-auto">
          {Array(9).fill(null).map((_, index) => (
            <Button
              key={index}
              onClick={() => handleCellClick(index)}
              disabled={!isGameActive || !isPlayerTurn || !!gameState?.board[index] || isMovePending}
              className={getCellClassName(index)}
              variant="ghost"
            >
              {gameState?.board[index] || ''}
            </Button>
          ))}
        </div>

        {!isGameActive && gameState?.status === 'waiting' && (
          <div className="text-center mt-6">
            <p className="text-slate-300">Waiting for another player to join...</p>
          </div>
        )}

        {isGameActive && !isPlayerTurn && (
          <div className="text-center mt-6">
            <p className="text-slate-300">Waiting for opponent's move...</p>
          </div>
        )}

        {isMovePending && (
          <div className="text-center mt-6">
            <p className="text-slate-300">Making move...</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}