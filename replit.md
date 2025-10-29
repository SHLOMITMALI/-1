# AI Course Survey Application

## Overview

This is an interactive Hebrew RTL survey application for an AI course targeting business owners. The application features advanced animations, glassmorphism design, multiple theme options, and comprehensive user experience features including auto-save functionality, keyboard navigation, and progress tracking.

The application is built as a single-page React application with a Node.js/Express backend, using Vite as the build tool and Tailwind CSS with shadcn/ui components for styling.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System**
- React 18 with TypeScript for component-based UI development
- Vite as the development server and build tool, providing fast HMR and optimized production builds
- Wouter for lightweight client-side routing
- React Query (@tanstack/react-query) for server state management

**UI Component System**
- shadcn/ui component library with Radix UI primitives for accessible, unstyled components
- Custom glassmorphism design system with three complete theme palettes (purple, blue, green)
- Tailwind CSS with custom configuration supporting RTL (right-to-left) layouts for Hebrew text
- Component aliases configured via path mapping (@/components, @/lib, @/hooks, @shared)

**Animation & Visual Effects**
- Framer Motion for declarative animations including card flips, stagger children, spring physics
- Custom particle effect system with floating icons and background animations
- Confetti celebration system with multiple shapes and physics
- Glassmorphism with backdrop-blur effects and gradient overlays

**State Management**
- Custom useLocalStorage hook for persistent form data across sessions
- Form state managed within Survey component with auto-save functionality
- Toast notifications for user feedback

**Keyboard Navigation**
- Custom useKeyboardNavigation hook supporting Enter, Backspace, and arrow keys
- Intelligent detection to avoid conflicts with text input fields

### Backend Architecture

**Server Framework**
- Express.js server with TypeScript
- Custom Vite middleware integration for development with HMR
- Static file serving for production builds
- Request logging with duration tracking

**API Design**
- RESTful API structure with /api prefix convention
- Prepared for CRUD operations through storage interface abstraction
- JSON request/response handling with raw body capture for webhooks

**Storage Layer**
- Abstract IStorage interface defining CRUD methods
- In-memory storage implementation (MemStorage) for development
- Database schema defined using Drizzle ORM with PostgreSQL dialect
- Survey responses schema includes all question fields plus metadata (time_taken, submitted_at, completed)

### Data Storage Solutions

**Database Configuration**
- Drizzle ORM configured for PostgreSQL via @neondatabase/serverless
- Schema migration support through drizzle-kit
- Connection via DATABASE_URL environment variable
- Schema includes survey_responses table with JSONB support for multi-select fields

**Client-Side Persistence**
- localStorage for auto-save functionality with JSON serialization
- Survey progress and form data persisted with unique key ('survey-data')
- Automatic cleanup after successful submission

**Database Schema Design**
- Survey responses table with fields mapping to all 8 survey questions
- JSONB columns for multi-select checkbox responses (improvement_areas)
- Metadata tracking: submission timestamp, completion time in seconds, completion status
- UUID primary keys generated via PostgreSQL gen_random_uuid()

### Design System

**Theme System**
- Three complete color palettes with gradient backgrounds and accent colors
- CSS custom properties for dynamic theming
- Glassmorphism effects: frosted glass cards with backdrop-blur-xl, semi-transparent overlays (bg-white/5 to bg-white/10)
- Border treatment with white/20 opacity and custom shadow glows per theme

**RTL (Right-to-Left) Support**
- Full Hebrew language support with dir="rtl" on all containers
- Tailwind configured for RTL layouts
- Typography hierarchy optimized for Hebrew text rendering
- Heebo font family via Google Fonts

**Responsive Design**
- Mobile-first approach with Tailwind breakpoints
- Custom useIsMobile hook for conditional rendering
- Viewport meta tags preventing unwanted zoom on mobile

### Authentication & Authorization

Currently, the application does not implement authentication. The storage interface includes user-related methods (getUser, getUserByUsername, createUser) suggesting future authentication capabilities, but these are not currently utilized by the survey application.

### External Dependencies

**UI & Component Libraries**
- @radix-ui/* (v1.x-v2.x): Comprehensive set of unstyled, accessible UI primitives
- shadcn/ui: Pre-built component system using Radix primitives
- lucide-react: Icon library for UI elements
- framer-motion: Animation library for advanced motion design
- embla-carousel-react: Carousel functionality

**Form & Validation**
- react-hook-form: Form state management
- @hookform/resolvers: Validation resolver integration
- zod: Schema validation
- drizzle-zod: Zod schema generation from Drizzle schemas

**Database & ORM**
- drizzle-orm: TypeScript ORM with PostgreSQL support
- @neondatabase/serverless: Neon serverless PostgreSQL driver
- drizzle-kit: Migration and schema management tool

**Styling**
- tailwindcss: Utility-first CSS framework
- tailwind-merge & clsx: Utility for merging Tailwind classes
- class-variance-authority: Type-safe variant management
- autoprefixer & postcss: CSS processing

**Development Tools**
- vite: Build tool and dev server
- @vitejs/plugin-react: React integration for Vite
- @replit/vite-plugin-*: Replit-specific development enhancements (error overlay, cartographer, dev banner)
- typescript & tsx: TypeScript support and execution

**Utilities**
- date-fns: Date manipulation and formatting
- wouter: Lightweight routing library
- nanoid: Unique ID generation

**Survey Application Specifics**
- 8 questions covering occupation, AI usage, improvement areas, problems, and contact information
- Question types: radio buttons, checkboxes, textarea, and contact form
- Progress tracking with estimated completion time
- Multi-language support (currently Hebrew)
- Theme switching capability (3 themes)