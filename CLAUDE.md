# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

ENISA Classifier is a full-stack web application that integrates with CrowdStrike Falcon API to classify security incidents using the ENISA Reference Incident Classification Taxonomy. The application features a modern dark-themed UI inspired by CrowdStrike's Falcon Console.

## Technology Stack

- **Backend**: Node.js, Express.js
- **Frontend**: Next.js 14, React 18, TypeScript, Tailwind CSS
- **API Integration**: CrowdStrike Falcon API (OAuth2)
- **Data Visualization**: Recharts
- **State Management**: React Query, Zustand

## Development Commands

```bash
# Install all dependencies (backend + frontend)
npm run install:all

# Run development servers (backend on :5001, frontend on :3000)
npm run dev

# Run backend only
npm run server:dev

# Run frontend only
npm run client:dev

# Build frontend for production
npm run build

# Start production server
npm start
```

## Project Structure

```
/server                 # Backend Express server
  /api                 # API route handlers
    incidents.js       # Incident endpoints with ENISA classification
    settings.js        # Credential management endpoints
    taxonomy.js        # ENISA taxonomy endpoints
  /services           
    crowdstrike.js    # CrowdStrike API client with OAuth2
    enisaTaxonomy.js  # ENISA classification engine
  index.js            # Server entry point

/client               # Frontend Next.js application
  /src
    /pages            # Next.js pages (dashboard, incidents, settings)
    /components       # Reusable React components
    /services         # API client services
    /styles          # Global styles and Tailwind config
```

## Key Architecture Decisions

1. **No User Authentication**: Application uses API key storage instead of user auth
2. **Local Credential Storage**: API credentials stored in `/config/credentials.json` (gitignored)
3. **Real-time Classification**: Incidents are classified on-the-fly using keyword matching
4. **CrowdStrike UI Mimicry**: Dark theme with similar color palette to Falcon Console

## API Integration Flow

1. User enters CrowdStrike API credentials in Settings
2. Backend requests OAuth2 token from CrowdStrike
3. Token is cached for 30 minutes (NodeCache)
4. All incident fetches include automatic ENISA classification
5. Classification uses pattern matching against incident properties

## ENISA Classification Categories

- abusive-content
- malicious-code (ransomware, trojans, etc.)
- information-gathering (phishing, scanning)
- intrusion-attempts
- intrusions (successful breaches)
- availability (DoS/DDoS)
- information-security
- fraud
- vulnerable
- other

## Common Development Tasks

### Adding New Classification Patterns
Edit `/server/services/enisaTaxonomy.js` and update the `classificationPatterns` object.

### Modifying UI Theme
Edit `/client/tailwind.config.js` for color palette changes.

### Adding New API Endpoints
1. Create route handler in `/server/api/`
2. Add to `/server/index.js`
3. Update client service in `/client/src/services/api.ts`

### Testing CrowdStrike Integration
Use the Settings page to test connection without making incident calls.

## Important Files

- `/server/services/crowdstrike.js` - Core CrowdStrike API integration
- `/server/services/enisaTaxonomy.js` - Classification logic
- `/client/src/pages/incidents.tsx` - Main incidents view
- `/client/src/components/Layout.tsx` - Application shell

## Security Considerations

- Never commit `.env` or `credentials.json`
- API credentials are stored locally only
- Rate limiting configured on `/api` endpoints
- CORS restricted to frontend origin