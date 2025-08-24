// ENISA Reference Incident Classification Taxonomy
// Based on: https://www.enisa.europa.eu/publications/reference-incident-classification-taxonomy

class ENISATaxonomy {
  constructor() {
    this.taxonomy = {
      // Main categories based on ENISA taxonomy
      'abusive-content': {
        name: 'Abusive Content',
        description: 'Spam, harassment, or inappropriate content',
        subcategories: {
          'spam': 'Unsolicited bulk messages',
          'harmful-speech': 'Hate speech, harassment, or bullying',
          'child-abuse': 'Child exploitation material'
        }
      },
      'malicious-code': {
        name: 'Malicious Code',
        description: 'Software designed to infiltrate or damage systems',
        subcategories: {
          'virus': 'Self-replicating malware',
          'worm': 'Standalone malware that spreads',
          'trojan': 'Malware disguised as legitimate software',
          'spyware': 'Software that gathers information',
          'ransomware': 'Malware that encrypts data for ransom',
          'rootkit': 'Software designed to maintain access',
          'botnet': 'Network of infected computers'
        }
      },
      'information-gathering': {
        name: 'Information Gathering',
        description: 'Reconnaissance and intelligence collection',
        subcategories: {
          'scanning': 'Network or vulnerability scanning',
          'sniffing': 'Network traffic interception',
          'phishing': 'Fraudulent attempt to obtain sensitive information'
        }
      },
      'intrusion-attempts': {
        name: 'Intrusion Attempts',
        description: 'Attempts to gain unauthorized access',
        subcategories: {
          'exploitation': 'Exploiting vulnerabilities',
          'login-attempts': 'Brute force or credential stuffing',
          'privilege-escalation': 'Attempting to gain higher privileges'
        }
      },
      'intrusions': {
        name: 'Intrusions',
        description: 'Successful unauthorized access',
        subcategories: {
          'compromise': 'System or account compromise',
          'unauthorized-access': 'Access without permission',
          'data-breach': 'Unauthorized data access or exfiltration'
        }
      },
      'availability': {
        name: 'Availability',
        description: 'Disruption of services or resources',
        subcategories: {
          'dos': 'Denial of Service',
          'ddos': 'Distributed Denial of Service',
          'sabotage': 'Deliberate system damage',
          'outage': 'Service interruption'
        }
      },
      'information-security': {
        name: 'Information Security',
        description: 'Compromise of information confidentiality or integrity',
        subcategories: {
          'data-leak': 'Unintentional data exposure',
          'data-loss': 'Loss of data',
          'unauthorized-modification': 'Tampering with data'
        }
      },
      'fraud': {
        name: 'Fraud',
        description: 'Deception for unlawful gain',
        subcategories: {
          'identity-theft': 'Stealing personal information',
          'financial-fraud': 'Financial theft or fraud',
          'copyright': 'Intellectual property violation'
        }
      },
      'vulnerable': {
        name: 'Vulnerable',
        description: 'System weaknesses or misconfigurations',
        subcategories: {
          'vulnerability': 'Security weakness',
          'misconfiguration': 'Incorrect security settings',
          'weak-crypto': 'Weak cryptographic implementation'
        }
      },
      'other': {
        name: 'Other',
        description: 'Incidents not fitting other categories',
        subcategories: {
          'unknown': 'Unknown incident type',
          'policy-violation': 'Violation of security policies'
        }
      }
    };

    // Keywords and patterns for automatic classification
    this.classificationPatterns = {
      'malicious-code': [
        'malware', 'virus', 'trojan', 'ransomware', 'spyware', 'rootkit', 'botnet',
        'backdoor', 'keylogger', 'rat', 'remote access trojan', 'cryptominer',
        'worm', 'dropper', 'loader', 'payload', 'c2', 'command and control'
      ],
      'intrusion-attempts': [
        'brute force', 'password attack', 'credential', 'authentication',
        'login attempt', 'failed login', 'exploitation attempt', 'CVE',
        'vulnerability scan', 'port scan', 'reconnaissance'
      ],
      'intrusions': [
        'compromised', 'breach', 'unauthorized access', 'privilege escalation',
        'lateral movement', 'persistence', 'data exfiltration', 'stolen data',
        'successful login', 'admin access'
      ],
      'information-gathering': [
        'phishing', 'spear phishing', 'social engineering', 'scanning',
        'enumeration', 'discovery', 'reconnaissance', 'sniffing'
      ],
      'availability': [
        'dos', 'ddos', 'denial of service', 'flood', 'resource exhaustion',
        'service disruption', 'outage', 'downtime'
      ],
      'fraud': [
        'fraud', 'scam', 'identity theft', 'financial', 'bitcoin',
        'cryptocurrency', 'payment', 'credit card'
      ]
    };
  }

  classifyIncident(incident) {
    const classification = {
      primary: null,
      secondary: null,
      confidence: 0,
      reasoning: []
    };

    // Analyze incident properties
    const textToAnalyze = this.extractTextFromIncident(incident);
    
    // Score each category based on keyword matches
    const scores = {};
    let maxScore = 0;
    let primaryCategory = 'other';

    for (const [category, keywords] of Object.entries(this.classificationPatterns)) {
      scores[category] = 0;
      
      for (const keyword of keywords) {
        const regex = new RegExp(keyword, 'gi');
        const matches = textToAnalyze.match(regex);
        if (matches) {
          scores[category] += matches.length;
          classification.reasoning.push(`Found "${keyword}" indicating ${category}`);
        }
      }

      if (scores[category] > maxScore) {
        maxScore = scores[category];
        primaryCategory = category;
      }
    }

    // Determine subcategory based on specific patterns
    const subcategory = this.determineSubcategory(primaryCategory, incident, textToAnalyze);

    // Calculate confidence (0-100)
    const confidence = Math.min(100, maxScore * 20);

    classification.primary = primaryCategory;
    classification.secondary = subcategory;
    classification.confidence = confidence;
    classification.taxonomyDetails = this.taxonomy[primaryCategory];

    return classification;
  }

  extractTextFromIncident(incident) {
    // Extract all relevant text fields from the incident
    const textFields = [];
    
    // Common CrowdStrike incident fields
    if (incident.description) textFields.push(incident.description);
    if (incident.name) textFields.push(incident.name);
    if (incident.tactic) textFields.push(incident.tactic);
    if (incident.technique) textFields.push(incident.technique);
    if (incident.objective) textFields.push(incident.objective);
    if (incident.status) textFields.push(incident.status);
    if (incident.behaviors) {
      incident.behaviors.forEach(behavior => {
        if (behavior.description) textFields.push(behavior.description);
        if (behavior.tactic) textFields.push(behavior.tactic);
        if (behavior.technique) textFields.push(behavior.technique);
      });
    }
    
    // For detections
    if (incident.detection_name) textFields.push(incident.detection_name);
    if (incident.detection_type) textFields.push(incident.detection_type);
    
    return textFields.join(' ').toLowerCase();
  }

  determineSubcategory(category, incident, textToAnalyze) {
    // Determine specific subcategory based on detailed analysis
    const subcategoryPatterns = {
      'malicious-code': {
        'ransomware': ['ransom', 'encrypt', 'locked', 'payment'],
        'trojan': ['trojan', 'disguised', 'hidden'],
        'spyware': ['spy', 'keylog', 'monitor', 'steal'],
        'botnet': ['bot', 'c2', 'command', 'zombie'],
        'virus': ['virus', 'infect', 'spread'],
        'rootkit': ['rootkit', 'kernel', 'hide', 'stealth']
      },
      'intrusion-attempts': {
        'exploitation': ['exploit', 'cve', 'vulnerability', 'rce'],
        'login-attempts': ['login', 'password', 'credential', 'brute'],
        'privilege-escalation': ['privilege', 'escalat', 'admin', 'root']
      },
      'intrusions': {
        'data-breach': ['exfiltrat', 'steal', 'download', 'transfer'],
        'compromise': ['compromis', 'pwn', 'own', 'control'],
        'unauthorized-access': ['unauthoriz', 'illegal', 'breach']
      }
    };

    if (subcategoryPatterns[category]) {
      for (const [subcat, patterns] of Object.entries(subcategoryPatterns[category])) {
        for (const pattern of patterns) {
          if (textToAnalyze.includes(pattern)) {
            return subcat;
          }
        }
      }
    }

    // Return first subcategory as default
    if (this.taxonomy[category] && this.taxonomy[category].subcategories) {
      return Object.keys(this.taxonomy[category].subcategories)[0];
    }

    return 'unknown';
  }

  getTaxonomy() {
    return this.taxonomy;
  }

  getCategoryDetails(category) {
    return this.taxonomy[category] || null;
  }
}

module.exports = new ENISATaxonomy();