const express = require('express');
const router = express.Router();
const enisaTaxonomy = require('../services/enisaTaxonomy');

// Get full ENISA taxonomy
router.get('/', (req, res) => {
  const taxonomy = enisaTaxonomy.getTaxonomy();
  res.json(taxonomy);
});

// Get specific category details
router.get('/:category', (req, res) => {
  const categoryDetails = enisaTaxonomy.getCategoryDetails(req.params.category);
  
  if (!categoryDetails) {
    return res.status(404).json({ error: 'Category not found' });
  }
  
  res.json(categoryDetails);
});

// Classify text manually (for testing)
router.post('/classify', (req, res) => {
  const { text, incident } = req.body;
  
  const testIncident = incident || {
    description: text,
    name: text
  };
  
  const classification = enisaTaxonomy.classifyIncident(testIncident);
  res.json(classification);
});

module.exports = router;