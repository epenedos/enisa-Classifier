# ENISA Classifier for CrowdStrike

A modern web application that integrates with CrowdStrike's Falcon API to automatically classify security incidents using the ENISA Reference Incident Classification Taxonomy.

## Features

- **CrowdStrike Integration**: Seamlessly connects to CrowdStrike Falcon API to fetch incidents, detections, and alerts
- **ENISA Taxonomy Classification**: Automatically classifies incidents based on ENISA's standardized taxonomy
- **Modern UI**: Interface inspired by CrowdStrike Falcon Console with dark theme
- **Real-time Dashboard**: Visual analytics with charts and statistics
- **Secure Credential Storage**: Local storage of API credentials (never committed to repository)
- **No Authentication Required**: Simple setup focused on API integration

## Tech Stack

- **Backend**: Node.js, Express.js
- **Frontend**: Next.js, React, TypeScript, Tailwind CSS
- **API Integration**: CrowdStrike Falcon API with OAuth2
- **Charts**: Recharts
- **State Management**: React Query, Zustand

## Prerequisites

- Node.js 16+ and npm
- CrowdStrike Falcon API credentials (Client ID and Client Secret)
- API scopes required:
  - Incidents: Read
  - Detections: Read
  - Alerts: Read

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd "enisa Classifier"
```

2. Install dependencies:
```bash
npm run install:all
```

3. Create a `.env` file in the root directory:
```bash
cp .env.example .env
```

4. Configure your environment variables in `.env` if needed (optional).

## Running the Application

### Development Mode

Start both backend and frontend in development mode:
```bash
npm run dev
```

This will start:
- Backend server on http://localhost:5001
- Frontend application on http://localhost:3000

### Production Mode

1. Build the frontend:
```bash
npm run build
```

2. Start the production server:
```bash
npm start
```

## Configuration

### Getting CrowdStrike API Credentials

1. Log in to your CrowdStrike Falcon console
2. Navigate to **Support → API Clients and Keys**
3. Click **"Add new API client"**
4. Select the following scopes:
   - Incidents: Read
   - Detections: Read  
   - Alerts: Read
5. Copy the Client ID and Client Secret

### Setting Up the Application

1. Open the application at http://localhost:3000
2. Navigate to **Settings** from the sidebar
3. Enter your CrowdStrike API credentials:
   - Client ID
   - Client Secret
   - API Base URL (default: https://api.crowdstrike.com)
4. Click **Save Credentials**
5. Click **Test Connection** to verify the setup

## ENISA Taxonomy Categories

The application classifies incidents into the following main categories:

- **Abusive Content**: Spam, harassment, inappropriate content
- **Malicious Code**: Viruses, trojans, ransomware, spyware
- **Information Gathering**: Scanning, phishing, reconnaissance
- **Intrusion Attempts**: Exploitation attempts, brute force
- **Intrusions**: Successful compromises, data breaches
- **Availability**: DoS/DDoS attacks, service disruptions
- **Information Security**: Data leaks, unauthorized modifications
- **Fraud**: Identity theft, financial fraud
- **Vulnerable**: Security weaknesses, misconfigurations

## Project Structure

```
enisa-classifier/
├── server/                 # Backend Node.js/Express server
│   ├── api/               # API route handlers
│   ├── services/          # Business logic and integrations
│   │   ├── crowdstrike.js    # CrowdStrike API client
│   │   └── enisaTaxonomy.js  # ENISA classification engine
│   └── index.js           # Server entry point
├── client/                # Frontend Next.js application
│   ├── src/
│   │   ├── pages/        # Next.js pages
│   │   ├── components/   # React components
│   │   ├── services/     # API client services
│   │   └── styles/       # Global styles and Tailwind config
│   └── package.json
├── package.json          # Root package.json
└── README.md
```

## API Endpoints

### Settings
- `GET /api/settings` - Check if credentials are configured
- `POST /api/settings/credentials` - Save API credentials
- `POST /api/settings/test` - Test API connection
- `DELETE /api/settings/credentials` - Clear stored credentials

### Incidents
- `GET /api/incidents` - Fetch incidents with ENISA classification
- `GET /api/incidents/:id` - Get single incident details
- `POST /api/incidents/:id/classify` - Manually classify incident
- `GET /api/incidents/detections` - Fetch detections
- `GET /api/incidents/alerts` - Fetch alerts

### Taxonomy
- `GET /api/taxonomy` - Get full ENISA taxonomy
- `GET /api/taxonomy/:category` - Get category details
- `POST /api/taxonomy/classify` - Classify text manually

## Security Considerations

- API credentials are stored locally in `config/credentials.json` (gitignored)
- Credentials should be encrypted in production environments
- CORS is configured to allow only the frontend origin
- Rate limiting is implemented on API endpoints
- Helmet.js is used for security headers

## Troubleshooting

### Connection Issues
- Verify your CrowdStrike API credentials are correct
- Check if your API client has the required scopes
- Ensure your CrowdStrike instance URL is correct

### Classification Accuracy
- The classification engine uses keyword matching and pattern recognition
- Manual classification can override automatic classification
- Confidence scores indicate the certainty of classification

## License

MIT

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.