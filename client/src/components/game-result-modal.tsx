import { Button } from "@/components/ui/button";
import { Trophy, RefreshCw, X as CloseIcon } from "lucide-react";
import type { Room, Player } from "@shared/schema";

interface GameResultModalProps {
  gameState: Room['gameState'];
  currentPlayer: Player | null;
  onPlayAgain: () => void;
  onClose: () => void;
  isResetPending: boolean;
}

export function GameResultModal({ 
  gameState, 
  currentPlayer, 
  onPlayAgain, 
  onClose, 
  isResetPending 
}: GameResultModalProps) {
  if (gameState?.status !== 'finished') return null;

  const didPlayerWin = gameState.winner === currentPlayer?.symbol;
  const isDraw = gameState.isDraw;

  const getResultData = () => {
    if (isDraw) {
      return {
        title: "It's a Draw!",
        description: "Good game! Nobody wins this round.",
        iconColor: "text-warning",
        bgGradient: "from-warning/90 to-warning/60"
      };
    } else if (didPlayerWin) {
      return {
        title: "You Won!",
        description: "Congratulations on your victory!",
        iconColor: "text-success",
        bgGradient: "from-success/90 to-success/60"
      };
    } else {
      return {
        title: "You Lost!",
        description: "Better luck next time!",
        iconColor: "text-destructive",
        bgGradient: "from-destructive/90 to-destructive/60"
      };
    }
  };

  const result = getResultData();

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className={`bg-gradient-to-r ${result.bgGradient} backdrop-blur-sm rounded-2xl p-8 border border-white/20 max-w-md w-full text-center relative`}>
        <Button
          onClick={onClose}
          variant="ghost"
          className="absolute top-4 right-4 text-white hover:bg-white/20 p-2"
        >
          <CloseIcon className="w-4 h-4" />
        </Button>

        <div className="mb-6">
          <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <Trophy className={`${result.iconColor} text-white text-3xl`} />
          </div>
          <h2 className="text-3xl font-bold text-white mb-2">{result.title}</h2>
          <p className="text-white/80">{result.description}</p>
        </div>

        <div className="flex space-x-3">
          <Button
            onClick={onPlayAgain}
            disabled={isResetPending}
            className="flex-1 bg-white/20 hover:bg-white/30 text-white font-semibold py-3 px-4 rounded-xl transition-colors flex items-center justify-center space-x-2"
          >
            <RefreshCw className="w-4 h-4" />
            <span>{isResetPending ? "Starting..." : "Play Again"}</span>
          </Button>
          <Button
            onClick={onClose}
            className="flex-1 bg-success hover:bg-success/80 text-success-foreground font-semibold py-3 px-4 rounded-xl transition-colors"
          >
            Continue
          </Button>
        </div>
      </div>
    </div>
  );
}