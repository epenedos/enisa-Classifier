const express = require('express');
const router = express.Router();
const enisaTaxonomy = require('../services/enisaTaxonomy');

// Demo incident data that mimics CrowdStrike format
const demoIncidents = [
  {
    incident_id: 'inc_123456789abcdef',
    name: 'Suspicious PowerShell Activity',
    description: 'Detected potentially malicious PowerShell commands attempting to download and execute remote content',
    status: 'new',
    state: 'open',
    fine_score: 85,
    created_timestamp: Math.floor(Date.now() / 1000) - 3600,
    modified_timestamp: Math.floor(Date.now() / 1000) - 1800,
    assigned_to_name: null,
    tactics: ['Execution', 'Defense Evasion'],
    techniques: ['T1059.001', 'T1027'],
    hosts: [
      {
        hostname: 'WORKSTATION-01',
        platform_name: 'Windows',
        os_version: 'Windows 10'
      }
    ]
  },
  {
    incident_id: 'inc_987654321fedcba',
    name: 'Ransomware Behavior Detected',
    description: 'File encryption activity detected with ransom note creation indicating possible ransomware attack',
    status: 'in_progress',
    state: 'open',
    fine_score: 95,
    created_timestamp: Math.floor(Date.now() / 1000) - 7200,
    modified_timestamp: Math.floor(Date.now() / 1000) - 900,
    assigned_to_name: 'Security Team',
    tactics: ['Impact'],
    techniques: ['T1486'],
    hosts: [
      {
        hostname: 'FILE-SERVER-02',
        platform_name: 'Windows',
        os_version: 'Windows Server 2019'
      }
    ]
  },
  {
    incident_id: 'inc_456789123abcdef',
    name: 'Phishing Email Campaign',
    description: 'Multiple users received suspicious emails with malicious attachments attempting credential harvesting',
    status: 'closed',
    state: 'closed',
    fine_score: 70,
    created_timestamp: Math.floor(Date.now() / 1000) - 86400,
    modified_timestamp: Math.floor(Date.now() / 1000) - 3600,
    assigned_to_name: 'SOC Analyst',
    tactics: ['Initial Access'],
    techniques: ['T1566.001'],
    hosts: []
  },
  {
    incident_id: 'inc_789123456defabc',
    name: 'Lateral Movement Detected',
    description: 'Unauthorized network access attempt using compromised credentials across multiple systems',
    status: 'in_progress',
    state: 'open',
    fine_score: 80,
    created_timestamp: Math.floor(Date.now() / 1000) - 5400,
    modified_timestamp: Math.floor(Date.now() / 1000) - 600,
    assigned_to_name: 'Security Team',
    tactics: ['Lateral Movement', 'Credential Access'],
    techniques: ['T1021', 'T1110'],
    hosts: [
      {
        hostname: 'DC-01',
        platform_name: 'Windows',
        os_version: 'Windows Server 2022'
      },
      {
        hostname: 'WORKSTATION-05',
        platform_name: 'Windows',
        os_version: 'Windows 11'
      }
    ]
  },
  {
    incident_id: 'inc_321654987cbafed',
    name: 'Data Exfiltration Attempt',
    description: 'Large volumes of sensitive data being transmitted to external IP addresses',
    status: 'new',
    state: 'open',
    fine_score: 90,
    created_timestamp: Math.floor(Date.now() / 1000) - 1800,
    modified_timestamp: Math.floor(Date.now() / 1000) - 1800,
    assigned_to_name: null,
    tactics: ['Exfiltration'],
    techniques: ['T1041'],
    hosts: [
      {
        hostname: 'DATABASE-01',
        platform_name: 'Linux',
        os_version: 'Ubuntu 20.04'
      }
    ]
  }
];

// Get demo incidents with ENISA classification
router.get('/incidents', (req, res) => {
  try {
    const { limit = 100, offset = 0 } = req.query;
    
    // Classify each incident using ENISA taxonomy
    const classifiedIncidents = demoIncidents.map(incident => {
      const classification = enisaTaxonomy.classifyIncident(incident);
      return {
        ...incident,
        enisa_classification: classification
      };
    });

    const start = parseInt(offset);
    const end = start + parseInt(limit);
    const paginatedIncidents = classifiedIncidents.slice(start, end);

    res.json({
      resources: paginatedIncidents,
      meta: {
        pagination: {
          offset: start,
          limit: parseInt(limit),
          total: classifiedIncidents.length
        }
      }
    });
  } catch (error) {
    console.error('Error fetching demo incidents:', error);
    res.status(500).json({ 
      error: 'Failed to fetch demo incidents',
      message: error.message 
    });
  }
});

// Get single demo incident
router.get('/incidents/:id', (req, res) => {
  try {
    const incident = demoIncidents.find(inc => inc.incident_id === req.params.id);
    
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
    console.error('Error fetching demo incident:', error);
    res.status(500).json({ 
      error: 'Failed to fetch demo incident',
      message: error.message 
    });
  }
});

module.exports = router;