# Overview

SYNC Sales Hub is a professional cross-platform mobile application designed as an internal tool for lead generation and sales outreach. The application provides AI-powered lead discovery and automated outreach content generation to streamline the sales process for SYNC TECH.

The app features a clean, mobile-first interface with two primary functions: finding business leads based on industry and location criteria, and generating personalized cold emails and proposal outlines for those leads. Built with modern web technologies and designed to be mobile-responsive, it maintains SYNC TECH's distinctive dark theme branding throughout.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React with TypeScript for type safety and modern development
- **UI Components**: Combination of Radix UI primitives and Material-UI components for consistent, accessible interfaces
- **Styling**: Tailwind CSS with custom CSS variables for SYNC TECH's dark theme branding
- **State Management**: React Query (TanStack Query) for server state management and Context API for local state
- **Routing**: Wouter for lightweight client-side routing
- **Build Tool**: Vite for fast development and optimized production builds

## Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript for full-stack type safety
- **API Design**: RESTful endpoints for lead search and outreach generation
- **Error Handling**: Centralized error middleware with proper HTTP status codes
- **Development**: Hot module replacement and development middleware integration

## Data Storage Solutions
- **Database**: PostgreSQL configured through Drizzle ORM
- **Schema Management**: Drizzle Kit for database migrations and schema changes
- **Connection**: Neon Database serverless connection for scalable PostgreSQL hosting
- **Data Models**: Structured tables for users, leads, and outreach content with proper relationships

## Authentication and Authorization
- **Session Management**: In-memory storage with planned database persistence
- **User Model**: Basic username/password authentication structure
- **Security**: Prepared for session-based authentication with secure cookie handling

## Mobile-First Design Approach
- **Responsive Layout**: Tailored for mobile devices with maximum width constraints
- **Navigation**: Bottom tab navigation pattern optimized for thumb navigation
- **Touch Interactions**: Large touch targets and mobile-friendly gesture support
- **Visual Design**: Dark theme with SYNC TECH branding (cyan accent #14c99e on dark backgrounds)

# External Dependencies

## AI and Machine Learning
- **OpenAI GPT Integration**: Primary AI service for lead generation and outreach content creation
- **Model**: Uses GPT-5 for advanced natural language processing and business intelligence
- **API Configuration**: Environment-based API key management with fallback handling

## UI Component Libraries
- **Radix UI**: Comprehensive set of unstyled, accessible UI primitives for complex components
- **Material-UI (MUI)**: Additional icon set and specialized components for enhanced user experience
- **shadcn/ui**: Pre-built component library based on Radix UI with Tailwind CSS styling

## Database and ORM
- **Neon Database**: Serverless PostgreSQL hosting for scalable data persistence
- **Drizzle ORM**: Type-safe database operations with automatic TypeScript inference
- **Connection Pooling**: Built-in connection management through Neon's serverless architecture

## Development and Build Tools
- **Vite**: Modern build tool with fast hot module replacement and optimized bundling
- **ESBuild**: High-performance bundler for production server builds
- **PostCSS**: CSS processing with Tailwind CSS and autoprefixer plugins

## Utility Libraries
- **Zod**: Runtime type validation for API requests and data schemas
- **Class Variance Authority**: Utility for creating type-safe component variant systems
- **CLSX**: Conditional className utilities for dynamic styling
- **Wouter**: Lightweight routing library optimized for small bundle sizes