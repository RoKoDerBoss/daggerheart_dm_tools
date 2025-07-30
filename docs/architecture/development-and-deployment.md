# Development and Deployment

## Local Development Setup

**Working Steps**:
```bash
# 1. Clone and install (Node.js 18+ required)
npm install

# 2. Start development server
npm run dev

# 3. Test on mobile viewport (required)
# Open browser dev tools, test mobile viewport

# 4. Run tests
npm run test
```

**Known Development Issues**:
- **Port 3000 Conflicts**: Use `npm run dev -- --port 3001` if needed
- **Node Modules**: Sometimes need to clear and reinstall for font loading
- **Build Cache**: Run `npm run clean` before production builds

## Build and Deployment Process

**Build Commands**:
- `npm run build` - Production build with static export (creates `out/` directory)
- `npm run netlify:build` - Clean build specifically for Netlify
- `npm run verify:netlify` - Validates build for deployment

**Deployment**:
- **Target**: Netlify static hosting
- **Process**: Automatic deployment from Git push
- **Configuration**: See `netlify.toml` for redirects and headers 