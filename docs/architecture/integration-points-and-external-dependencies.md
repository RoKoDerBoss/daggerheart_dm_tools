# Integration Points and External Dependencies

## External Services

| Service | Purpose | Integration Type | Key Files |
|---------|---------|------------------|-----------|
| Google Fonts | Typography | CDN | `src/app/layout.tsx` |
| Netlify | Hosting | Static files | `netlify.toml` |

**No External APIs**: System is fully self-contained for offline gaming sessions.

## Internal Integration Points

- **Tool Registration**: Central registry enables automatic routing and navigation
- **State Management**: Context providers enable tool intercommunication
- **Component System**: shadCN base → Fantasy wrappers → Tool components
- **Data Flow**: JSON files → Utility functions → Components → User interface 