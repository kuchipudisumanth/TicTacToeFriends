import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { GameBoard } from "@/components/game-board";
import { RoomManagement } from "@/components/room-management";
import { GameStatus } from "@/components/game-status";
import { GameResultModal } from "@/components/game-result-modal";
import { Chat } from "@/components/chat";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Gamepad } from "lucide-react";
import type { Room, Player } from "@shared/schema";

interface RoomWithPlayers extends Room {
  players: Player[];
}

export default function Room({ params }: { params: { roomCode: string } }) {
  const [, setLocation] = useLocation();
  const [currentPlayer, setCurrentPlayer] = useState<Player | null>(null);
  const [showResultModal, setShowResultModal] = useState(false);
  const { toast } = useToast();

  const { data: roomData, isLoading, error } = useQuery<RoomWithPlayers>({
    queryKey: ['/api/rooms/code', params.roomCode],
    queryFn: async () => {
      const response = await apiRequest("GET", `/api/rooms/code/${params.roomCode}`);
      const room = await response.json() as Room;
      const playersResponse = await apiRequest("GET", `/api/rooms/${room.id}`);
      return playersResponse.json() as Promise<RoomWithPlayers>;
    },
    refetchInterval: 2000, // Poll every 2 seconds for real-time updates
  });

  const joinRoomMutation = useMutation({
    mutationFn: async (playerData: { symbol: string; name: string }) => {
      const response = await apiRequest("POST", `/api/rooms/${roomData?.id}/join`, playerData);
      return response.json() as Promise<Player>;
    },
    onSuccess: (player) => {
      setCurrentPlayer(player);
      queryClient.invalidateQueries({ queryKey: ['/api/rooms/code', params.roomCode] });
      toast({
        title: "Joined Game!",
        description: `You are playing as ${player.symbol}`,
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to join the game.",
        variant: "destructive",
      });
    },
  });

  const makeMoveeMutation = useMutation({
    mutationFn: async ({ cellIndex, symbol }: { cellIndex: number; symbol: string }) => {
      const response = await apiRequest("POST", `/api/rooms/${roomData?.id}/move`, {
        cellIndex,
        symbol,
      });
      return response.json() as Promise<Room>;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/rooms/code', params.roomCode] });
    },
    onError: () => {
      toast({
        title: "Invalid Move",
        description: "That move is not allowed.",
        variant: "destructive",
      });
    },
  });

  const resetGameMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", `/api/rooms/${roomData?.id}/reset`);
      return response.json() as Promise<Room>;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/rooms/code', params.roomCode] });
      setShowResultModal(false);
      toast({
        title: "Game Reset",
        description: "Starting a new game!",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to reset the game.",
        variant: "destructive",
      });
    },
  });

  // Auto-join as the first available player
  useEffect(() => {
    if (roomData && !currentPlayer && roomData.players && roomData.players.length < 2) {
      const takenSymbols = roomData.players.map(p => p.symbol);
      const availableSymbol = takenSymbols.includes('X') ? 'O' : 'X';
      const playerName = `Player ${roomData.players.length + 1}`;
      joinRoomMutation.mutate({ symbol: availableSymbol, name: playerName });
    }
  }, [roomData, currentPlayer]);

  // Show result modal when game finishes
  useEffect(() => {
    if (roomData?.gameState?.status === 'finished' && !showResultModal) {
      setShowResultModal(true);
    }
  }, [roomData?.gameState?.status, showResultModal]);

  const handleMakeMove = (cellIndex: number) => {
    if (!currentPlayer || !roomData) return;
    
    if (roomData.gameState?.currentPlayer !== currentPlayer.symbol) {
      toast({
        title: "Not Your Turn",
        description: "Wait for the other player to make their move.",
        variant: "destructive",
      });
      return;
    }

    makeMoveeMutation.mutate({ cellIndex, symbol: currentPlayer.symbol });
  };

  const handleCopyLink = () => {
    const url = window.location.href;
    navigator.clipboard.writeText(url).then(() => {
      toast({
        title: "Link Copied!",
        description: "Share this link with your friend to join the game.",
      });
    });
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <div className="flex items-center justify-center min-h-[50vh]">
          <div className="glassmorphism rounded-2xl p-8 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-white">Loading game...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !roomData) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <div className="flex items-center justify-center min-h-[50vh]">
          <div className="glassmorphism rounded-2xl p-8 text-center">
            <p className="text-white mb-4">Room not found or an error occurred.</p>
            <Button
              onClick={() => setLocation("/")}
              className="bg-primary hover:bg-primary/80"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Home
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      {/* Header */}
      <header className="text-center mb-8">
        <div className="flex items-center justify-between mb-4">
          <Button
            onClick={() => setLocation("/")}
            variant="ghost"
            className="text-white hover:bg-white/10"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Home
          </Button>
        </div>
        <div className="inline-flex items-center space-x-3 glassmorphism rounded-2xl px-6 py-4">
          <Gamepad className="text-primary text-2xl" />
          <h1 className="text-3xl font-bold text-white">Room {roomData.code}</h1>
        </div>
      </header>

      {/* Main Game Interface */}
      <div className="grid grid-cols-1 lg:grid-cols-4 xl:grid-cols-5 gap-8">
        {/* Left Panel - Room Management */}
        <div className="lg:col-span-1">
          <RoomManagement
            room={roomData}
            currentPlayer={currentPlayer}
            onCopyLink={handleCopyLink}
          />
        </div>

        {/* Center Panel - Game Board */}
        <div className="lg:col-span-2 xl:col-span-3 space-y-6">
          <GameStatus
            gameState={roomData.gameState}
            players={roomData.players}
            currentPlayer={currentPlayer}
            onResetGame={() => resetGameMutation.mutate()}
            isResetPending={resetGameMutation.isPending}
          />

          <GameBoard
            gameState={roomData.gameState}
            onMakeMove={handleMakeMove}
            isMovePending={makeMoveeMutation.isPending}
            currentPlayer={currentPlayer}
          />
        </div>

        {/* Right Panel - Chat */}
        <div className="lg:col-span-1">
          <Chat
            roomId={roomData.id}
            currentPlayer={currentPlayer}
          />
        </div>
      </div>

      {/* Game Result Modal */}
      {showResultModal && roomData.gameState && (
        <GameResultModal
          gameState={roomData.gameState}
          currentPlayer={currentPlayer}
          onPlayAgain={() => resetGameMutation.mutate()}
          onClose={() => setShowResultModal(false)}
          isResetPending={resetGameMutation.isPending}
        />
      )}

      {/* Connection Status */}
      <div className="fixed bottom-4 right-4 z-40">
        <div className="bg-success/90 backdrop-blur-sm rounded-xl px-4 py-2 border border-success/30 flex items-center space-x-2">
          <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
          <span className="text-white text-sm font-medium">Connected</span>
        </div>
      </div>
    </div>
  );
}
