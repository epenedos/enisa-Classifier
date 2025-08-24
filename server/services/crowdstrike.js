const axios = require('axios');
const NodeCache = require('node-cache');

class CrowdStrikeService {
  constructor() {
    // Cache tokens for 30 minutes (they typically last 30 minutes)
    this.tokenCache = new NodeCache({ stdTTL: 1800 });
    this.credentials = null;
    this.baseURL = 'https://api.crowdstrike.com';
  }

  setCredentials(clientId, clientSecret, baseURL = null) {
    this.credentials = { clientId, clientSecret };
    if (baseURL) {
      this.baseURL = baseURL;
    }
    // Clear token cache when credentials change
    this.tokenCache.flushAll();
  }

  hasCredentials() {
    return this.credentials && this.credentials.clientId && this.credentials.clientSecret;
  }

  async getAccessToken() {
    if (!this.hasCredentials()) {
      throw new Error('CrowdStrike API credentials not configured');
    }

    // Check cache first
    const cachedToken = this.tokenCache.get('access_token');
    if (cachedToken) {
      return cachedToken;
    }

    try {
      // OAuth2 token endpoint
      const tokenUrl = `${this.baseURL}/oauth2/token`;
      
      const params = new URLSearchParams();
      params.append('client_id', this.credentials.clientId);
      params.append('client_secret', this.credentials.clientSecret);
      params.append('grant_type', 'client_credentials');

      const response = await axios.post(tokenUrl, params, {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'Accept': 'application/json'
        },
        timeout: 10000 // 10 second timeout
      });

      const { access_token, expires_in } = response.data;
      
      // Cache the token (expires_in is in seconds, cache wants seconds)
      this.tokenCache.set('access_token', access_token, expires_in - 60); // Expire 1 minute early
      
      return access_token;
    } catch (error) {
      console.error('Error getting CrowdStrike access token:', {
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data,
        message: error.message,
        url: tokenUrl
      });
      
      if (error.response?.status === 400) {
        throw new Error('Invalid client credentials or grant type');
      } else if (error.response?.status === 401) {
        throw new Error('Invalid client ID or secret');
      } else if (error.code === 'ECONNABORTED' || error.code === 'TIMEOUT') {
        throw new Error('Connection timeout - CrowdStrike API may be unreachable');
      } else if (error.code === 'ENOTFOUND' || error.code === 'ECONNREFUSED') {
        throw new Error('Cannot reach CrowdStrike API - check network connection');
      } else {
        throw new Error(`Failed to authenticate with CrowdStrike API: ${error.response?.status || error.message}`);
      }
    }
  }

  async makeApiRequest(endpoint, method = 'GET', data = null, params = null) {
    const token = await this.getAccessToken();
    
    const config = {
      method,
      url: `${this.baseURL}${endpoint}`,
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/json',
        'Content-Type': 'application/json'
      },
      timeout: 15000 // 15 second timeout
    };

    if (params) {
      config.params = params;
    }

    if (data && (method === 'POST' || method === 'PUT' || method === 'PATCH')) {
      config.data = data;
    }

    try {
      const response = await axios(config);
      return response.data;
    } catch (error) {
      console.error(`API request failed: ${endpoint}`, error.response?.data || error.message);
      throw error;
    }
  }

  async getIncidents(params = {}) {
    // Default parameters for incident query
    const queryParams = {
      limit: params.limit || 100,
      offset: params.offset || 0
//      sort: params.sort || 'created_timestamp.desc'
    };

    if (params.filter) {
      queryParams.filter = params.filter;
    }

    // First, get incident IDs
    const incidentIds = await this.makeApiRequest('/incidents/queries/incidents/v1', 'GET', null, queryParams);
    
    if (!incidentIds.resources || incidentIds.resources.length === 0) {
      return { resources: [], meta: incidentIds.meta };
    }

    // Then get full incident details
    const incidentDetails = await this.makeApiRequest('/incidents/entities/incidents/GET/v1', 'POST', {
      ids: incidentIds.resources
    });

    return incidentDetails;
  }

  async getIncidentDetails(incidentId) {
    const response = await this.makeApiRequest('/incidents/entities/incidents/GET/v1', 'POST', {
      ids: [incidentId]
    });

    return response.resources ? response.resources[0] : null;
  }

  async getDetections(params = {}) {
    // Default parameters for detection query
    const queryParams = {
      limit: params.limit || 100,
      offset: params.offset || 0,
      sort: params.sort || 'first_behavior.desc'
    };

    if (params.filter) {
      queryParams.filter = params.filter;
    }

    // First, get detection IDs
    const detectionIds = await this.makeApiRequest('/detects/queries/detects/v1', 'GET', null, queryParams);
    
    if (!detectionIds.resources || detectionIds.resources.length === 0) {
      return { resources: [], meta: detectionIds.meta };
    }

    // Then get full detection details
    const detectionDetails = await this.makeApiRequest('/detects/entities/summaries/GET/v1', 'POST', {
      ids: detectionIds.resources
    });

    return detectionDetails;
  }

  async getAlerts(params = {}) {
    const queryParams = {
      limit: params.limit || 100,
      offset: params.offset || 0
    };

    if (params.filter) {
      queryParams.filter = params.filter;
    }

    // Get alerts
    const alertIds = await this.makeApiRequest('/alerts/queries/alerts/v1', 'GET', null, queryParams);
    
    if (!alertIds.resources || alertIds.resources.length === 0) {
      return { resources: [], meta: alertIds.meta };
    }

    // Get alert details
    const alertDetails = await this.makeApiRequest('/alerts/entities/alerts/v1', 'POST', {
      ids: alertIds.resources
    });

    return alertDetails;
  }

  async testConnection() {
    try {
      // First, just test authentication
      const token = await this.getAccessToken();
      console.log('Successfully obtained access token');
      
      // Try a simple API call to verify the token works
      try {
        // Use the incidents endpoint which should be available with your scopes
        await this.makeApiRequest('/incidents/queries/incidents/v1', 'GET', null, { limit: 1 });
        return { success: true, message: 'Connection and API access successful' };
      } catch (apiError) {
        console.log('Incidents endpoint test failed, trying alerts endpoint...');
        try {
          // Try alerts endpoint as backup
          await this.makeApiRequest('/alerts/queries/alerts/v1', 'GET', null, { limit: 1 });
          return { success: true, message: 'Connection successful via alerts endpoint' };
        } catch (alertError) {
          console.log('Both endpoints failed, but authentication worked');
          // If endpoints fail but auth worked, it's likely a permissions issue
          if (apiError.response?.status === 403 || alertError.response?.status === 403) {
            return { 
              success: true, 
              message: 'Authentication successful! Your credentials work but may need additional API scopes for full functionality.' 
            };
          } else if (apiError.response?.status === 404 || alertError.response?.status === 404) {
            return { 
              success: true, 
              message: 'Authentication successful! API endpoints may not be available in your CrowdStrike environment.' 
            };
          }
          throw apiError;
        }
      }
    } catch (error) {
      console.error('Connection test failed:', error.message);
      return { success: false, message: error.message };
    }
  }
}

module.exports = new CrowdStrikeService();