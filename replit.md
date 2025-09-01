# Overview

Nano Banana Image Editor is a full-stack web application for AI-powered image editing using natural language prompts. The application leverages Google's Gemini AI models to provide both text-to-image generation and image-to-image editing capabilities, allowing users to edit images through simple conversational prompts rather than complex editing tools.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **React 18** with TypeScript for the main UI framework
- **Vite** as the build tool and development server with hot module replacement
- **TailwindCSS** for styling with a custom design system
- **Radix UI** components for accessible, headless UI primitives
- **shadcn/ui** component library built on top of Radix for consistent design
- **Wouter** for lightweight client-side routing
- **TanStack Query** for server state management and API caching
- **React Hook Form** with Zod validation for form handling

## Backend Architecture
- **Express.js** server with TypeScript
- **Multer** for handling file uploads with 50MB size limits
- **Modular route system** separating API endpoints from server configuration
- **Custom error handling middleware** for consistent error responses
- **Memory storage** with interface abstraction for future database migration

## Database Design
- **Drizzle ORM** configured for PostgreSQL with type-safe schema definitions
- **Two main entities**: Users and GeneratedImages
- **Users table**: Basic authentication with username/password
- **GeneratedImages table**: Stores prompts, generation modes, image URLs, and metadata
- **Database migrations** managed through Drizzle Kit

## AI Integration
- **Google Gemini AI** integration with two distinct capabilities:
  - Image analysis using Gemini 2.5 Pro for detailed image descriptions
  - Image generation using Gemini 2.0 Flash Preview for creating new images
- **Dual operation modes**: text-to-image and image-to-image editing
- **File processing pipeline** for reference image handling and analysis

## State Management
- **TanStack Query** for server state with automatic caching and synchronization
- **React hooks** for local component state
- **Toast notifications** for user feedback using Radix Toast primitives
- **Form state** managed through React Hook Form with Zod schema validation

# External Dependencies

## AI Services
- **Google Gemini API** - Primary AI service for image generation and analysis
- **@google/genai** - Official Google Generative AI SDK

## Database & Storage
- **Neon Database** - Serverless PostgreSQL database (@neondatabase/serverless)
- **Drizzle ORM** - Type-safe database ORM with PostgreSQL dialect
- **File system storage** - Local storage for uploaded images and generated content

## UI & Design
- **Radix UI** - Complete suite of accessible UI primitives
- **TailwindCSS** - Utility-first CSS framework
- **Lucide React** - Icon library for consistent iconography
- **Google Fonts** - Typography with Inter, DM Sans, Fira Code, and Geist Mono

## Development Tools
- **Vite** - Build tool with React plugin and runtime error overlay
- **TypeScript** - Type safety across frontend and backend
- **ESBuild** - Fast JavaScript bundler for production builds
- **PostCSS** - CSS processing with Autoprefixer

## Authentication & Sessions
- **connect-pg-simple** - PostgreSQL session store for Express sessions
- Basic username/password authentication system ready for enhancement

## Utility Libraries
- **date-fns** - Date manipulation and formatting
- **clsx & tailwind-merge** - Conditional CSS class utilities
- **class-variance-authority** - Type-safe variant API for components
- **cmdk** - Command palette component for enhanced UX