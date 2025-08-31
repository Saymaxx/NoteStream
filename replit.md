# Overview

This is a full-stack note-taking application built with React, Express, and PostgreSQL. The application provides user authentication (both email/password and Replit OAuth), note management with tagging and favoriting capabilities, and email verification for new accounts. It features a modern UI built with shadcn/ui components and TailwindCSS, providing a clean and responsive user experience for creating, organizing, and managing personal notes.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript and Vite for development
- **UI Library**: shadcn/ui components built on Radix UI primitives
- **Styling**: TailwindCSS with CSS variables for theming
- **State Management**: TanStack React Query for server state management
- **Routing**: Wouter for client-side routing
- **Form Handling**: React Hook Form with Zod validation
- **Build Tool**: Vite with custom configuration for monorepo structure

## Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **Database ORM**: Drizzle ORM for type-safe database operations
- **Authentication**: Dual authentication system supporting both Replit OAuth and JWT-based email/password authentication
- **Session Management**: Express sessions with PostgreSQL storage
- **Email Service**: Nodemailer for OTP verification emails
- **Security**: bcrypt for password hashing, JWT for token-based authentication

## Database Design
- **Primary Database**: PostgreSQL with Neon serverless configuration
- **Schema Management**: Drizzle Kit for migrations and schema management
- **Core Tables**:
  - `users`: User profiles with support for both OAuth and email/password authentication
  - `notes`: User notes with title, content, tags, favorite status, and soft delete
  - `sessions`: Session storage for OAuth authentication
  - `otpVerifications`: Email verification codes with expiration

## Authentication System
- **Dual Authentication**: Supports both Replit OAuth (for Replit environment) and traditional email/password authentication
- **Email Verification**: OTP-based email verification for new accounts
- **Session Handling**: Server-side sessions for OAuth, JWT tokens for email/password authentication
- **Security Features**: Password hashing, secure session cookies, token-based API authentication

## API Structure
- **RESTful Design**: Standard HTTP methods for CRUD operations
- **Authentication Endpoints**: `/api/auth/*` for signup, signin, OTP verification
- **Note Management**: `/api/notes` for creating, reading, updating, and deleting notes
- **User Management**: `/api/user` for user profile operations
- **Error Handling**: Centralized error handling with appropriate HTTP status codes

# External Dependencies

## Database Services
- **Neon Database**: Serverless PostgreSQL database with connection pooling
- **Database URL**: Environment variable-based configuration for database connections

## Authentication Services
- **Replit OAuth**: OpenID Connect integration for Replit-based authentication
- **JWT**: Self-managed JSON Web Token authentication for standalone deployments

## Email Services
- **SMTP Provider**: Configurable email service (Gmail or custom SMTP) for OTP delivery
- **Nodemailer**: Email sending library with support for various SMTP providers

## Development Tools
- **Replit Integration**: Vite plugins for Replit development environment
- **TypeScript**: Full type safety across frontend and backend
- **ESBuild**: Fast bundling for production builds

## UI Components
- **Radix UI**: Headless UI primitives for accessibility and functionality
- **Lucide Icons**: Comprehensive icon library for UI elements
- **React Icons**: Additional icons including social media icons