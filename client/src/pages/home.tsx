import { useState } from "react";
import { useLocation } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Gamepad, Plus, DoorOpen, Users, Rocket } from "lucide-react";
import type { Room } from "@shared/schema";

export default function Home() {
  const [, setLocation] = useLocation();
  const [roomCode, setRoomCode] = useState("");
  const { toast } = useToast();

  const createRoomMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/rooms");
      return response.json() as Promise<Room>;
    },
    onSuccess: (room) => {
      setLocation(`/room/${room.code}`);
      toast({
        title: "Room Created!",
        description: `Room ${room.code} has been created successfully.`,
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create room. Please try again.",
        variant: "destructive",
      });
    },
  });

  const joinRoomMutation = useMutation({
    mutationFn: async (code: string) => {
      const response = await apiRequest("GET", `/api/rooms/code/${code}`);
      return response.json() as Promise<Room>;
    },
    onSuccess: (room) => {
      setLocation(`/room/${room.code}`);
      toast({
        title: "Joined Room!",
        description: `Successfully joined room ${room.code}.`,
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Room not found. Please check the room code.",
        variant: "destructive",
      });
    },
  });

  const handleCreateRoom = () => {
    createRoomMutation.mutate();
  };

  const handleJoinRoom = () => {
    if (!roomCode.trim()) {
      toast({
        title: "Error",
        description: "Please enter a room code.",
        variant: "destructive",
      });
      return;
    }
    joinRoomMutation.mutate(roomCode.toUpperCase());
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      {/* Header */}
      <header className="text-center mb-8">
        <div className="inline-flex items-center space-x-3 glassmorphism rounded-2xl px-6 py-4">
          <Gamepad className="text-primary text-2xl" />
          <h1 className="text-3xl font-bold text-white">Multiplayer Tic Tac Toe</h1>
        </div>
        <p className="text-slate-300 mt-3 text-lg">Create or join a room to play with friends</p>
      </header>

      {/* Main Content */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-2xl mx-auto">
        {/* Create Room Card */}
        <Card className="glassmorphism glassmorphism-hover">
          <CardContent className="p-6">
            <div className="flex items-center space-x-3 mb-4">
              <Plus className="text-success text-xl" />
              <h3 className="text-xl font-semibold text-white">Create New Room</h3>
            </div>
            <p className="text-slate-300 mb-4">Start a new game and invite friends</p>
            <Button
              onClick={handleCreateRoom}
              disabled={createRoomMutation.isPending}
              className="w-full bg-success hover:bg-success/80 text-success-foreground font-semibold py-3 px-4 rounded-xl transition-colors flex items-center justify-center space-x-2"
            >
              <Rocket className="w-4 h-4" />
              <span>
                {createRoomMutation.isPending ? "Creating..." : "Create Room"}
              </span>
            </Button>
          </CardContent>
        </Card>

        {/* Join Room Card */}
        <Card className="glassmorphism glassmorphism-hover">
          <CardContent className="p-6">
            <div className="flex items-center space-x-3 mb-4">
              <DoorOpen className="text-secondary text-xl" />
              <h3 className="text-xl font-semibold text-white">Join Existing Room</h3>
            </div>
            <p className="text-slate-300 mb-4">Enter room code to join a game</p>
            <div className="space-y-3">
              <Input
                type="text"
                placeholder="Enter room code..."
                value={roomCode}
                onChange={(e) => setRoomCode(e.target.value)}
                className="w-full bg-white/5 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-slate-400 focus:border-secondary focus:outline-none focus:ring-2 focus:ring-secondary/20 transition-colors"
                onKeyPress={(e) => e.key === 'Enter' && handleJoinRoom()}
              />
              <Button
                onClick={handleJoinRoom}
                disabled={joinRoomMutation.isPending}
                className="w-full bg-secondary hover:bg-secondary/80 text-secondary-foreground font-semibold py-3 px-4 rounded-xl transition-colors flex items-center justify-center space-x-2"
              >
                <Users className="w-4 h-4" />
                <span>
                  {joinRoomMutation.isPending ? "Joining..." : "Join Room"}
                </span>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
