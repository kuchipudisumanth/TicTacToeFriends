# Replit.md

## Overview

This is a full-stack multiplayer Tic-Tac-Toe web application built with React, Express, and PostgreSQL. The application allows players to create game rooms, share room codes, and play real-time games against each other. It features a modern UI with Tailwind CSS and shadcn/ui components, along with a responsive design that works on both desktop and mobile devices.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript and Vite for development
- **Routing**: Wouter for client-side routing (lightweight alternative to React Router)
- **State Management**: React Query (TanStack Query) for server state management and caching
- **UI Framework**: shadcn/ui components built on Radix UI primitives
- **Styling**: Tailwind CSS with custom design tokens and glassmorphism effects
- **Form Handling**: React Hook Form with Zod validation
- **Build System**: Vite with TypeScript support and hot module replacement

### Backend Architecture
- **Framework**: Express.js with TypeScript running on Node.js
- **API Design**: RESTful API with JSON responses
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Session Management**: Express sessions with PostgreSQL store using connect-pg-simple
- **Development**: Hot reload with tsx for server-side TypeScript execution
- **Error Handling**: Centralized error middleware with structured JSON responses

### Data Storage
- **Primary Database**: PostgreSQL hosted on Neon Database
- **ORM**: Drizzle ORM with type-safe schema definitions
- **Schema**: Two main tables - `rooms` (game sessions with JSON game state) and `players` (user participation in rooms)
- **Migrations**: Drizzle Kit for database schema migrations and version control
- **Fallback Storage**: In-memory storage implementation for development/testing

### Game State Management
- **Real-time Updates**: Polling-based approach with React Query's automatic refetching
- **Game Logic**: Server-side game state validation and win condition checking
- **State Persistence**: JSON-based game state stored in PostgreSQL
- **Room Codes**: Auto-generated 6-character alphanumeric codes for easy room sharing

### Authentication and Authorization
- **Session-based**: Express sessions for player identification
- **Room Access**: Code-based room joining without traditional authentication
- **Player Management**: Automatic player creation when joining rooms
- **Connection Tracking**: Player online/offline status tracking

## External Dependencies

### Database and Infrastructure
- **Neon Database**: Serverless PostgreSQL hosting with connection pooling
- **Drizzle ORM**: Type-safe database operations and schema management
- **connect-pg-simple**: PostgreSQL session store for Express sessions

### UI and Styling
- **Radix UI**: Accessible component primitives for complex UI elements
- **Tailwind CSS**: Utility-first CSS framework with custom design system
- **Lucide React**: Consistent icon library for UI elements
- **shadcn/ui**: Pre-built component library with customizable design tokens

### Development and Build Tools
- **Vite**: Fast development server and optimized production builds
- **TypeScript**: Static type checking across frontend and backend
- **ESBuild**: Fast JavaScript bundler for production builds
- **tsx**: TypeScript execution for development server hot reload

### State Management and API
- **TanStack React Query**: Server state management with automatic caching and refetching
- **Zod**: Runtime type validation for API requests and form data
- **React Hook Form**: Form state management with validation integration
- **Wouter**: Lightweight client-side routing solution

### Additional Libraries
- **date-fns**: Date manipulation and formatting utilities
- **class-variance-authority**: Type-safe CSS class variants
- **clsx & tailwind-merge**: Conditional CSS class composition
- **embla-carousel-react**: Touch-friendly carousel component