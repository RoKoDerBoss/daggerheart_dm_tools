# Appendix - Useful Commands and Scripts

## Frequently Used Commands

```bash
npm run dev                 # Start development server
npm run build              # Production build
npm run test               # Run test suite
npm run lint               # Check code quality
npm run type-check         # TypeScript validation
npm run clean              # Clear build cache
npm run netlify:build      # Clean production build
npm run verify:netlify     # Validate deployment readiness
```

## Debugging and Troubleshooting

- **Build Issues**: Check `scripts/verify-build.js` output for detailed diagnostics
- **Performance**: Use built-in performance test components in `src/test/dice/`
- **Mobile Issues**: Test with actual devices or accurate viewport simulation
- **Type Errors**: Ensure all game data files have proper TypeScript definitions

## Adding Documentation

- **Location**: All documentation goes in `docs/` directory (NOT root)
- **Categories**: Use existing subdirectories (development/, game-systems/, etc.)
- **Format**: Follow existing markdown patterns
- **Navigation**: Update `docs/README.md` when adding new docs

---

**Remember**: This is a mature, well-architected system with excellent documentation and testing. Focus on understanding existing patterns before making changes, and always maintain the high quality standards already established. 