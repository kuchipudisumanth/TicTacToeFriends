import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Trophy, RotateCcw } from "lucide-react";
import type { Room, Player } from "@shared/schema";

interface GameStatusProps {
  gameState: Room['gameState'];
  players: Player[];
  currentPlayer: Player | null;
  onResetGame: () => void;
  isResetPending: boolean;
}

export function GameStatus({ 
  gameState, 
  players, 
  currentPlayer, 
  onResetGame, 
  isResetPending 
}: GameStatusProps) {
  const currentPlayerData = players.find(p => p.symbol === gameState?.currentPlayer);
  const otherPlayer = players.find(p => p.symbol !== gameState?.currentPlayer);

  const isCurrentPlayerTurn = currentPlayer?.symbol === gameState?.currentPlayer;

  return (
    <Card className="glassmorphism">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <Trophy className="text-warning text-xl" />
            <h3 className="text-xl font-semibold text-white">Game Status</h3>
          </div>
          <Button
            onClick={onResetGame}
            disabled={isResetPending}
            className="bg-slate-600 hover:bg-slate-500 text-white py-2 px-4 rounded-lg transition-colors text-sm"
          >
            <RotateCcw className="w-4 h-4 mr-2" />
            {isResetPending ? "Resetting..." : "Reset"}
          </Button>
        </div>

        {gameState?.status === 'finished' ? (
          // Game Over Status
          <div className="text-center">
            <div className="text-2xl font-bold text-white mb-2">
              {gameState.winner ? `${gameState.winner} Wins!` : "It's a Draw!"}
            </div>
            <div className="text-slate-300">
              {gameState.winner 
                ? `Player ${gameState.winner} has won the game`
                : "The game ended in a draw"}
            </div>
          </div>
        ) : gameState?.status === 'waiting' ? (
          // Waiting for Players
          <div className="text-center">
            <div className="text-xl font-semibold text-white mb-2">Waiting for Players</div>
            <div className="text-slate-300">
              Need {2 - players.length} more player{2 - players.length !== 1 ? 's' : ''} to start
            </div>
          </div>
        ) : (
          // Turn Indicator
          <div className="flex items-center justify-center space-x-6">
            {/* Current Turn */}
            <div className={`flex items-center space-x-3 rounded-xl px-4 py-3 border-2 ${
              isCurrentPlayerTurn 
                ? 'bg-primary/20 border-primary' 
                : 'bg-slate-600/20 border-slate-600 opacity-60'
            }`}>
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold text-xl ${
                isCurrentPlayerTurn ? 'bg-primary' : 'bg-slate-600'
              }`}>
                {currentPlayerData?.symbol || gameState?.currentPlayer}
              </div>
              <div>
                <div className="text-white font-semibold">
                  {isCurrentPlayerTurn ? "Your Turn" : "Their Turn"}
                </div>
                <div className={`text-sm ${isCurrentPlayerTurn ? 'text-primary' : 'text-slate-500'}`}>
                  {currentPlayerData?.name || `Player ${gameState?.currentPlayer}`}
                </div>
              </div>
            </div>

            <div className="text-slate-500 text-2xl">vs</div>

            {/* Other Player */}
            <div className={`flex items-center space-x-3 rounded-xl px-4 py-3 border-2 ${
              !isCurrentPlayerTurn 
                ? 'bg-secondary/20 border-secondary' 
                : 'bg-slate-600/20 border-slate-600 opacity-60'
            }`}>
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold text-xl ${
                !isCurrentPlayerTurn ? 'bg-secondary' : 'bg-slate-600'
              }`}>
                {otherPlayer?.symbol || (gameState?.currentPlayer === 'X' ? 'O' : 'X')}
              </div>
              <div>
                <div className="text-white font-semibold">
                  {!isCurrentPlayerTurn ? "Their Turn" : "Waiting"}
                </div>
                <div className={`text-sm ${!isCurrentPlayerTurn ? 'text-secondary' : 'text-slate-500'}`}>
                  {otherPlayer?.name || `Player ${gameState?.currentPlayer === 'X' ? 'O' : 'X'}`}
                </div>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}