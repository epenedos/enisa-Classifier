const express = require('express');
const router = express.Router();
const crowdstrikeService = require('../services/crowdstrike');
const enisaTaxonomy = require('../services/enisaTaxonomy');

// Get all incidents with ENISA classification
router.get('/', async (req, res) => {
  try {
    if (!crowdstrikeService.hasCredentials()) {
      return res.status(401).json({ 
        error: 'CrowdStrike API credentials not configured',
        message: 'Please configure your API credentials in settings'
      });
    }

    const { limit = 100, offset = 0, filter, sort } = req.query;
    
    // Fetch incidents from CrowdStrike
    const incidents = await crowdstrikeService.getIncidents({
      limit: parseInt(limit),
      offset: parseInt(offset),
      filter,
      sort
    });

    // Classify each incident using ENISA taxonomy
    const classifiedIncidents = incidents.resources.map(incident => {
      const classification = enisaTaxonomy.classifyIncident(incident);
      return {
        ...incident,
        enisa_classification: classification
      };
    });

    res.json({
      resources: classifiedIncidents,
      meta: incidents.meta
    });
  } catch (error) {
    console.error('Error fetching incidents:', error);
    res.status(500).json({ 
      error: 'Failed to fetch incidents',
      message: error.message 
    });
  }
});

// Get single incident with classification
router.get('/:id', async (req, res) => {
  try {
    if (!crowdstrikeService.hasCredentials()) {
      return res.status(401).json({ 
        error: 'CrowdStrike API credentials not configured' 
      });
    }

    const incident = await crowdstrikeService.getIncidentDetails(req.params.id);
    
    if (!incident) {
      return res.status(404).json({ error: 'Incident not found' });
    }

    // Add ENISA classification
    const classification = enisaTaxonomy.classifyIncident(incident);
    
    res.json({
      ...incident,
      enisa_classification: classification
    });
  } catch (error) {
    console.error('Error fetching incident:', error);
    res.status(500).json({ 
      error: 'Failed to fetch incident',
      message: error.message 
    });
  }
});

// Get detections with classification
router.get('/detections', async (req, res) => {
  try {
    if (!crowdstrikeService.hasCredentials()) {
      return res.status(401).json({ 
        error: 'CrowdStrike API credentials not configured' 
      });
    }

    const { limit = 100, offset = 0, filter, sort } = req.query;
    
    const detections = await crowdstrikeService.getDetections({
      limit: parseInt(limit),
      offset: parseInt(offset),
      filter,
      sort
    });

    // Classify each detection
    const classifiedDetections = detections.resources.map(detection => {
      const classification = enisaTaxonomy.classifyIncident(detection);
      return {
        ...detection,
        enisa_classification: classification
      };
    });

    res.json({
      resources: classifiedDetections,
      meta: detections.meta
    });
  } catch (error) {
    console.error('Error fetching detections:', error);
    res.status(500).json({ 
      error: 'Failed to fetch detections',
      message: error.message 
    });
  }
});

// Get alerts with classification
router.get('/alerts', async (req, res) => {
  try {
    if (!crowdstrikeService.hasCredentials()) {
      return res.status(401).json({ 
        error: 'CrowdStrike API credentials not configured' 
      });
    }

    const { limit = 100, offset = 0, filter } = req.query;
    
    const alerts = await crowdstrikeService.getAlerts({
      limit: parseInt(limit),
      offset: parseInt(offset),
      filter
    });

    // Classify each alert
    const classifiedAlerts = alerts.resources.map(alert => {
      const classification = enisaTaxonomy.classifyIncident(alert);
      return {
        ...alert,
        enisa_classification: classification
      };
    });

    res.json({
      resources: classifiedAlerts,
      meta: alerts.meta
    });
  } catch (error) {
    console.error('Error fetching alerts:', error);
    res.status(500).json({ 
      error: 'Failed to fetch alerts',
      message: error.message 
    });
  }
});

// Manually classify or update classification
router.post('/:id/classify', async (req, res) => {
  try {
    const { primary, secondary, reasoning } = req.body;
    
    // This would typically update a database
    // For now, we'll just return the classification
    res.json({
      incident_id: req.params.id,
      classification: {
        primary,
        secondary,
        confidence: 100, // Manual classification has 100% confidence
        reasoning: reasoning || ['Manually classified by user'],
        taxonomyDetails: enisaTaxonomy.getCategoryDetails(primary)
      }
    });
  } catch (error) {
    res.status(500).json({ 
      error: 'Failed to update classification',
      message: error.message 
    });
  }
});

module.exports = router;