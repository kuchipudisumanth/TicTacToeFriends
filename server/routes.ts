import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertPlayerSchema, makeMoveSchema, insertMessageSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Create a new room
  app.post("/api/rooms", async (req, res) => {
    try {
      const room = await storage.createRoom();
      res.json(room);
    } catch (error) {
      res.status(500).json({ message: "Failed to create room" });
    }
  });

  // Get room by code
  app.get("/api/rooms/code/:code", async (req, res) => {
    try {
      const room = await storage.getRoomByCode(req.params.code);
      if (!room) {
        return res.status(404).json({ message: "Room not found" });
      }
      res.json(room);
    } catch (error) {
      res.status(500).json({ message: "Failed to get room" });
    }
  });

  // Get room by id with players
  app.get("/api/rooms/:id", async (req, res) => {
    try {
      const room = await storage.getRoomById(req.params.id);
      if (!room) {
        return res.status(404).json({ message: "Room not found" });
      }
      
      const players = await storage.getRoomPlayers(req.params.id);
      res.json({ ...room, players });
    } catch (error) {
      res.status(500).json({ message: "Failed to get room" });
    }
  });

  // Join a room
  app.post("/api/rooms/:id/join", async (req, res) => {
    try {
      const roomId = req.params.id;
      const playerData = insertPlayerSchema.parse(req.body);
      
      const player = await storage.addPlayerToRoom(roomId, playerData);
      if (!player) {
        return res.status(400).json({ message: "Unable to join room - room full or not found" });
      }
      
      res.json(player);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid player data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to join room" });
    }
  });

  // Make a move
  app.post("/api/rooms/:id/move", async (req, res) => {
    try {
      const moveData = makeMoveSchema.parse({
        ...req.body,
        roomId: req.params.id
      });
      
      const room = await storage.makeMove(moveData);
      if (!room) {
        return res.status(400).json({ message: "Invalid move" });
      }
      
      res.json(room);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid move data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to make move" });
    }
  });

  // Reset game
  app.post("/api/rooms/:id/reset", async (req, res) => {
    try {
      const room = await storage.resetGame(req.params.id);
      if (!room) {
        return res.status(404).json({ message: "Room not found" });
      }
      
      res.json(room);
    } catch (error) {
      res.status(500).json({ message: "Failed to reset game" });
    }
  });

  // Get messages for a room
  app.get("/api/rooms/:id/messages", async (req, res) => {
    try {
      const messages = await storage.getRoomMessages(req.params.id);
      res.json(messages);
    } catch (error) {
      res.status(500).json({ message: "Failed to get messages" });
    }
  });

  // Send a message to a room
  app.post("/api/rooms/:id/messages", async (req, res) => {
    try {
      const roomId = req.params.id;
      const { playerId, ...messageData } = req.body;
      
      if (!playerId) {
        return res.status(400).json({ message: "Player ID is required" });
      }
      
      // Validate that the room exists
      const room = await storage.getRoomById(roomId);
      if (!room) {
        return res.status(404).json({ message: "Room not found" });
      }
      
      // Validate that the player exists and belongs to this room
      const players = await storage.getRoomPlayers(roomId);
      const player = players.find(p => p.id === playerId);
      if (!player) {
        return res.status(403).json({ message: "Player not found or not authorized for this room" });
      }
      
      const validatedMessageData = insertMessageSchema.parse(messageData);
      
      // Trim content and ensure it's not empty
      const trimmedContent = validatedMessageData.content.trim();
      if (!trimmedContent) {
        return res.status(400).json({ message: "Message content cannot be empty" });
      }
      
      const message = await storage.addMessage(roomId, playerId, { content: trimmedContent });
      
      res.json(message);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid message data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to send message" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
