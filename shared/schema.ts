import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, json, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const rooms = pgTable("rooms", {
  id: varchar("id").primaryKey(),
  code: varchar("code", { length: 6 }).notNull().unique(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  gameState: json("game_state").$type<{
    board: (string | null)[];
    currentPlayer: string;
    status: 'waiting' | 'playing' | 'finished';
    winner: string | null;
    isDraw: boolean;
  }>().default({
    board: Array(9).fill(null),
    currentPlayer: 'X',
    status: 'waiting',
    winner: null,
    isDraw: false
  }),
  playerCount: integer("player_count").default(0),
});

export const players = pgTable("players", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  roomId: varchar("room_id").references(() => rooms.id).notNull(),
  symbol: varchar("symbol", { length: 1 }).notNull(), // 'X' or 'O'
  name: text("name").notNull(),
  isConnected: integer("is_connected").default(1), // 1 for true, 0 for false
  joinedAt: timestamp("joined_at").defaultNow().notNull(),
});

export const messages = pgTable("messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  roomId: varchar("room_id").references(() => rooms.id).notNull(),
  playerId: varchar("player_id").references(() => players.id).notNull(),
  content: text("content").notNull(),
  sentAt: timestamp("sent_at").defaultNow().notNull(),
});

export const insertRoomSchema = createInsertSchema(rooms).pick({
  code: true,
});

export const insertPlayerSchema = createInsertSchema(players).pick({
  symbol: true,
  name: true,
});

export const makeMoveSchema = z.object({
  roomId: z.string(),
  cellIndex: z.number().min(0).max(8),
  symbol: z.string().length(1),
});

export const insertMessageSchema = createInsertSchema(messages).pick({
  content: true,
});

export type InsertRoom = z.infer<typeof insertRoomSchema>;
export type Room = typeof rooms.$inferSelect;
export type InsertPlayer = z.infer<typeof insertPlayerSchema>;
export type Player = typeof players.$inferSelect;
export type MakeMove = z.infer<typeof makeMoveSchema>;
export type InsertMessage = z.infer<typeof insertMessageSchema>;
export type Message = typeof messages.$inferSelect;
