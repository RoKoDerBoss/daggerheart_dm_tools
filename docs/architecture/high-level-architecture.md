# High Level Architecture

## Technical Summary

**Architecture Type**: Modern Next.js 15 Static Export SPA  
**Deployment Model**: Static hosting on Netlify with edge optimizations  
**Data Strategy**: JSON-based with TypeScript utilities (no database)  
**State Management**: React Context + Reducers for complex tools, local state for simple tools  
**Component Strategy**: shadCN/ui ONLY + Custom Fantasy wrappers + Tool components (NO custom UI components)

## Actual Tech Stack

| Category | Technology | Version | Notes |
|----------|------------|---------|--------|
| Runtime | Node.js | ^18.18.0 \|\| >=20.0.0 | **Critical constraint for build** |
| Framework | Next.js | 15.x | App Router, React 19, static export |
| Language | TypeScript | Latest | **100% TypeScript coverage required** |
| Styling | Tailwind CSS | 3.4.17 | **v3 only - v4 breaks shadCN** |
| Components | shadCN/ui | Latest | **Radix UI primitives required** |
| Icons | Lucide React | Latest | **Consistent iconography** |
| Testing | Jest | Latest | **60% coverage, mobile-focused** |
| Fonts | Google Fonts | N/A | Inter + Cormorant Upright |

## Repository Structure Reality Check

- **Type**: Single repository (monorepo structure)
- **Package Manager**: npm (lock file committed)
- **Build Tool**: Next.js 15 built-in (webpack under hood)
- **Notable**: Static export configuration in `next.config.js` 