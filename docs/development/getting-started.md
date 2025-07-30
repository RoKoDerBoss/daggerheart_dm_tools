# Getting Started

Welcome to the Daggerheart DM Tools development environment! This guide will help you set up your development environment and understand the project structure.

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js 18+** (recommended: latest LTS version)
- **npm** (comes with Node.js) or **yarn**
- **Git** for version control
- A code editor (VS Code recommended)

## Quick Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/RoKoDerBoss/daggerheart_dm_tools.git
   cd daggerheart_dm_tools
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```

4. **Open the application**
   - Visit [http://localhost:3000](http://localhost:3000) in your browser
   - The app will automatically reload when you make changes

## Development Scripts

```bash
# Development
npm run dev        # Start development server
npm run build      # Build for production
npm run start      # Start production server
npm run preview    # Build and serve locally for testing

# Code Quality
npm run lint       # Run ESLint
npm run lint:fix   # Run ESLint with auto-fix
npm run type-check # Run TypeScript compiler without emitting files

# Testing
npm run test       # Run Jest tests
npm run test:watch # Run Jest in watch mode
npm run test:coverage # Run Jest with coverage report

# Build Analysis
npm run build:analyze # Build with bundle analyzer
npm run netlify:build # Clean build for Netlify deployment
```

## Project Structure Overview

```
daggerheart_dm_tools/
├── src/
│   ├── app/                    # Next.js App Router pages
│   │   ├── globals.css         # Global styles and CSS variables
│   │   ├── layout.tsx          # Root layout
│   │   └── tools/[toolName]/   # Dynamic tool routing
│   ├── components/
│   │   ├── ui/                 # shadCN base components
│   │   ├── tools/              # Tool implementations
│   │   └── *.tsx               # Layout and utility components
│   ├── config/
│   │   └── tools.ts            # Tool registry and routing
│   ├── data/                   # Game data (JSON files)
│   ├── lib/                    # Utility functions
│   ├── hooks/                  # Custom React hooks
│   └── types/                  # TypeScript type definitions
├── docs/                       # Documentation
├── public/                     # Static assets
├── tasks/                      # Project management files
└── out/                        # Built static files
```

## Key Technologies

- **Next.js 15** with App Router and React 19
- **TypeScript** for complete type safety
- **Tailwind CSS** with custom design system
- **shadCN/ui** component library with Radix UI primitives
- **Static export** for deployment

## First Steps

1. **Explore the codebase**
   - Look at `src/config/tools.ts` to understand tool registration
   - Check `src/components/tools/` for existing tool implementations
   - Review `src/app/tools/[toolName]/page.tsx` for routing

2. **Make a small change**
   - Edit a tool component in `src/components/tools/`
   - Save and see the changes in your browser

3. **Run tests**
   ```bash
   npm run test
   ```

4. **Check code quality**
   ```bash
   npm run lint
   npm run type-check
   ```

## Development Workflow

1. **Create a feature branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. **Make your changes**
   - Follow the existing code patterns
   - Use TypeScript for type safety
   - Follow the component structure guidelines

3. **Test your changes**
   ```bash
   npm run test
   npm run lint
   npm run type-check
   ```

4. **Build and verify**
   ```bash
   npm run build
   ```

5. **Submit your changes**
   - Commit your changes with descriptive messages
   - Push to your branch
   - Create a pull request

## Common Tasks

### Adding a New Tool
1. Add tool definition to `src/config/tools.ts`
2. Create component in `src/components/tools/`
3. Add component mapping in `src/app/tools/[toolName]/page.tsx`

### Modifying Existing Tools
1. Edit the component in `src/components/tools/`
2. Update types if needed in `src/types/`
3. Test thoroughly on mobile and desktop

### Working with Data
1. Game data is stored in `src/data/` as JSON files
2. Use utility functions in `src/lib/` for data processing
3. Maintain type safety for all data structures

## Troubleshooting

### Common Issues

**Port already in use:**
```bash
# Kill process on port 3000
npx kill-port 3000
# Or use a different port
npm run dev -- --port 3001
```

**Node modules issues:**
```bash
# Clear and reinstall
rm -rf node_modules package-lock.json
npm install
```

**Build errors:**
```bash
# Clear build cache
npm run clean
npm run build
```

### Getting Help

1. Check the [Architecture Overview](./architecture.md) for system understanding
2. Review existing components for patterns
3. Check the [Component System](./component-system.md) guide
4. Look at the [Tool Development](./tool-development.md) guide

## Next Steps

- Read the [Architecture Overview](./architecture.md) to understand the system design
- Check the [Component System](./component-system.md) for component usage patterns
- Review the [Tool Development](./tool-development.md) guide for adding new tools
- Explore the [Game Systems](../game-systems/) documentation for game-specific features

Happy coding! 🚀