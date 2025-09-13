import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Users, Copy, Clock } from "lucide-react";
import type { Room, Player } from "@shared/schema";

interface RoomManagementProps {
  room: Room & { players: Player[] };
  currentPlayer: Player | null;
  onCopyLink: () => void;
}

export function RoomManagement({ room, currentPlayer, onCopyLink }: RoomManagementProps) {
  return (
    <Card className="glassmorphism">
      <CardContent className="p-6">
        <div className="flex items-center space-x-3 mb-4">
          <Users className="text-primary text-xl" />
          <h3 className="text-xl font-semibold text-white">Room Details</h3>
        </div>
        
        <div className="space-y-4">
          {/* Room Code */}
          <div className="glassmorphism rounded-xl p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-slate-300">Room Code:</span>
              <span className="font-mono text-white font-bold text-lg">{room.code}</span>
            </div>
            <Button
              onClick={onCopyLink}
              className="w-full bg-white/10 hover:bg-white/20 text-white py-2 px-3 rounded-lg text-sm transition-colors flex items-center justify-center space-x-2"
            >
              <Copy className="w-4 h-4" />
              <span>Copy Invite Link</span>
            </Button>
          </div>

          {/* Players */}
          <div className="space-y-2">
            <h4 className="text-white font-semibold">Players:</h4>
            
            {room.players.map((player) => (
              <div key={player.id} className="flex items-center space-x-3 bg-white/5 rounded-lg p-3">
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-white font-bold">
                  {player.symbol}
                </div>
                <span className="text-white">{player.name}</span>
                {currentPlayer?.id === player.id && (
                  <span className="text-primary text-sm font-medium">(You)</span>
                )}
                <span className="text-success text-sm ml-auto">Connected</span>
              </div>
            ))}
            
            {/* Empty slot */}
            {room.players.length < 2 && (
              <div className="flex items-center space-x-3 bg-white/5 rounded-lg p-3 opacity-50">
                <div className="w-8 h-8 bg-slate-600 rounded-lg flex items-center justify-center text-slate-400">
                  <Clock className="w-4 h-4" />
                </div>
                <span className="text-slate-400">Waiting for player...</span>
              </div>
            )}
          </div>

          {/* Game Status */}
          <div className="bg-white/5 rounded-lg p-3">
            <div className="text-slate-300 text-sm">Game Status:</div>
            <div className="text-white font-semibold capitalize">
              {room.gameState?.status === 'waiting' && 'Waiting for Players'}
              {room.gameState?.status === 'playing' && 'Game in Progress'}
              {room.gameState?.status === 'finished' && 'Game Finished'}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}