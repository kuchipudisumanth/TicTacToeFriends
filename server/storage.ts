import { type Room, type Player, type InsertRoom, type InsertPlayer, type MakeMove, type Message, type InsertMessage } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Room operations
  createRoom(): Promise<Room>;
  getRoomByCode(code: string): Promise<Room | undefined>;
  getRoomById(id: string): Promise<Room | undefined>;
  updateRoomGameState(roomId: string, gameState: Room['gameState']): Promise<Room | undefined>;
  
  // Player operations
  addPlayerToRoom(roomId: string, playerData: Omit<InsertPlayer, 'roomId'>): Promise<Player | undefined>;
  getRoomPlayers(roomId: string): Promise<Player[]>;
  updatePlayerConnection(playerId: string, isConnected: boolean): Promise<void>;
  
  // Game operations
  makeMove(moveData: MakeMove): Promise<Room | undefined>;
  resetGame(roomId: string): Promise<Room | undefined>;
  
  // Message operations
  addMessage(roomId: string, playerId: string, messageData: InsertMessage): Promise<Message>;
  getRoomMessages(roomId: string): Promise<Message[]>;
}

export class MemStorage implements IStorage {
  private rooms: Map<string, Room>;
  private players: Map<string, Player>;
  private messages: Map<string, Message>;

  constructor() {
    this.rooms = new Map();
    this.players = new Map();
    this.messages = new Map();
  }

  private generateRoomCode(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < 6; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  }

  private checkWinner(board: (string | null)[]): { winner: string | null; isDraw: boolean } {
    const winPatterns = [
      [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
      [0, 3, 6], [1, 4, 7], [2, 5, 8], // columns
      [0, 4, 8], [2, 4, 6] // diagonals
    ];

    for (const pattern of winPatterns) {
      const [a, b, c] = pattern;
      if (board[a] && board[a] === board[b] && board[a] === board[c]) {
        return { winner: board[a], isDraw: false };
      }
    }

    const isDraw = board.every(cell => cell !== null);
    return { winner: null, isDraw };
  }

  async createRoom(): Promise<Room> {
    const id = randomUUID();
    const code = this.generateRoomCode();
    const room: Room = {
      id,
      code,
      createdAt: new Date(),
      gameState: {
        board: Array(9).fill(null),
        currentPlayer: 'X',
        status: 'waiting',
        winner: null,
        isDraw: false
      },
      playerCount: 0
    };
    this.rooms.set(id, room);
    return room;
  }

  async getRoomByCode(code: string): Promise<Room | undefined> {
    return Array.from(this.rooms.values()).find(room => room.code === code);
  }

  async getRoomById(id: string): Promise<Room | undefined> {
    return this.rooms.get(id);
  }

  async updateRoomGameState(roomId: string, gameState: Room['gameState']): Promise<Room | undefined> {
    const room = this.rooms.get(roomId);
    if (!room) return undefined;
    
    room.gameState = gameState;
    this.rooms.set(roomId, room);
    return room;
  }

  async addPlayerToRoom(roomId: string, playerData: Omit<InsertPlayer, 'roomId'>): Promise<Player | undefined> {
    const room = this.rooms.get(roomId);
    if (!room || (room.playerCount ?? 0) >= 2) return undefined;

    const playerId = randomUUID();
    const player: Player = {
      id: playerId,
      roomId,
      symbol: playerData.symbol,
      name: playerData.name,
      isConnected: 1,
      joinedAt: new Date()
    };

    this.players.set(playerId, player);
    
    // Update room player count and game status
    room.playerCount = (room.playerCount ?? 0) + 1;
    if (room.playerCount === 2 && room.gameState) {
      room.gameState.status = 'playing';
    }
    this.rooms.set(roomId, room);

    return player;
  }

  async getRoomPlayers(roomId: string): Promise<Player[]> {
    return Array.from(this.players.values()).filter(player => player.roomId === roomId);
  }

  async updatePlayerConnection(playerId: string, isConnected: boolean): Promise<void> {
    const player = this.players.get(playerId);
    if (player) {
      player.isConnected = isConnected ? 1 : 0;
      this.players.set(playerId, player);
    }
  }

  async makeMove(moveData: MakeMove): Promise<Room | undefined> {
    const room = this.rooms.get(moveData.roomId);
    if (!room || !room.gameState) return undefined;

    const { board, currentPlayer, status } = room.gameState;
    
    // Validate move
    if (status !== 'playing' || 
        currentPlayer !== moveData.symbol || 
        board[moveData.cellIndex] !== null) {
      return undefined;
    }

    // Make move
    const newBoard = [...board];
    newBoard[moveData.cellIndex] = moveData.symbol;
    
    // Check game result
    const { winner, isDraw } = this.checkWinner(newBoard);
    
    // Update game state
    room.gameState = {
      board: newBoard,
      currentPlayer: currentPlayer === 'X' ? 'O' : 'X',
      status: winner || isDraw ? 'finished' : 'playing',
      winner,
      isDraw
    };

    this.rooms.set(moveData.roomId, room);
    return room;
  }

  async resetGame(roomId: string): Promise<Room | undefined> {
    const room = this.rooms.get(roomId);
    if (!room) return undefined;

    room.gameState = {
      board: Array(9).fill(null),
      currentPlayer: 'X',
      status: room.playerCount === 2 ? 'playing' : 'waiting',
      winner: null,
      isDraw: false
    };

    this.rooms.set(roomId, room);
    return room;
  }

  async addMessage(roomId: string, playerId: string, messageData: InsertMessage): Promise<Message> {
    const messageId = randomUUID();
    const message: Message = {
      id: messageId,
      roomId,
      playerId,
      content: messageData.content,
      sentAt: new Date()
    };

    this.messages.set(messageId, message);
    return message;
  }

  async getRoomMessages(roomId: string): Promise<Message[]> {
    return Array.from(this.messages.values())
      .filter(message => message.roomId === roomId)
      .sort((a, b) => a.sentAt.getTime() - b.sentAt.getTime());
  }
}

export const storage = new MemStorage();
