const express = require('express');
const router = express.Router();
const fs = require('fs').promises;
const path = require('path');
const crowdstrikeService = require('../services/crowdstrike');

// Configuration file path (stored locally, not in repo)
const CONFIG_FILE = path.join(__dirname, '../../config/credentials.json');

// Get current settings (without sensitive data)
router.get('/', async (req, res) => {
  try {
    const hasCredentials = crowdstrikeService.hasCredentials();
    res.json({
      configured: hasCredentials,
      message: hasCredentials ? 'API credentials are configured' : 'API credentials not configured'
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to get settings' });
  }
});

// Save API credentials
router.post('/credentials', async (req, res) => {
  try {
    const { clientId, clientSecret, baseURL } = req.body;

    console.log('Received credentials request:', { clientId: clientId ? 'provided' : 'missing', clientSecret: clientSecret ? 'provided' : 'missing', baseURL });

    if (!clientId || !clientSecret) {
      return res.status(400).json({ 
        error: 'Client ID and Client Secret are required' 
      });
    }

    // Set credentials in service
    crowdstrikeService.setCredentials(clientId, clientSecret, baseURL);

    // Save credentials to local file first (before testing)
    const configDir = path.dirname(CONFIG_FILE);
    await fs.mkdir(configDir, { recursive: true });
    
    const config = {
      clientId,
      clientSecret,
      baseURL: baseURL || 'https://api.crowdstrike.com',
      savedAt: new Date().toISOString()
    };

    await fs.writeFile(CONFIG_FILE, JSON.stringify(config, null, 2));
    console.log('Credentials saved to file');

    // Return success immediately, test connection in background
    res.json({ 
      success: true,
      message: 'Credentials saved successfully. Use Test Connection to verify API access.' 
    });

    // Test the connection in background (don't block the response)
    console.log('Testing CrowdStrike connection in background...');
    setImmediate(async () => {
      try {
        const testResult = await crowdstrikeService.testConnection();
        console.log('Background test result:', testResult);
      } catch (testError) {
        console.error('Background connection test error:', testError.message);
      }
    });
  } catch (error) {
    console.error('Error saving credentials:', error);
    res.status(500).json({ 
      error: 'Failed to save credentials',
      message: error.message 
    });
  }
});

// Test API connection
router.post('/test', async (req, res) => {
  try {
    console.log('Testing connection...');
    
    if (!crowdstrikeService.hasCredentials()) {
      return res.status(400).json({ 
        success: false,
        message: 'No credentials configured' 
      });
    }
    
    const testResult = await crowdstrikeService.testConnection();
    console.log('Connection test result:', testResult);
    
    if (testResult.success) {
      res.json(testResult);
    } else {
      res.status(401).json(testResult);
    }
  } catch (error) {
    console.error('Test endpoint error:', error);
    res.status(500).json({ 
      success: false,
      message: error.message 
    });
  }
});

// Clear credentials
router.delete('/credentials', async (req, res) => {
  try {
    // Clear from service
    crowdstrikeService.setCredentials(null, null);
    
    // Delete config file if it exists
    try {
      await fs.unlink(CONFIG_FILE);
    } catch (err) {
      // File might not exist, that's okay
    }

    res.json({ 
      success: true,
      message: 'Credentials cleared successfully' 
    });
  } catch (error) {
    res.status(500).json({ 
      error: 'Failed to clear credentials',
      message: error.message 
    });
  }
});

// Load credentials on startup
async function loadCredentials() {
  try {
    const configData = await fs.readFile(CONFIG_FILE, 'utf8');
    const config = JSON.parse(configData);
    
    if (config.clientId && config.clientSecret) {
      crowdstrikeService.setCredentials(
        config.clientId,
        config.clientSecret,
        config.baseURL
      );
      console.log('Loaded saved CrowdStrike credentials');
    }
  } catch (error) {
    // No saved credentials, that's okay
    console.log('No saved credentials found');
  }
}

// Load credentials when module loads
loadCredentials();

module.exports = router;