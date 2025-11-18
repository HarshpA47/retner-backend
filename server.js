const express = require('express');
const cors = require('cors');
const fs = require('fs').promises;
const path = require('path');

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

const DATA_DIR = path.join(__dirname, 'data');
const CAMPAIGNS_FILE = path.join(DATA_DIR, 'campaigns.json');
const CLICKS_FILE = path.join(DATA_DIR, 'clicks.json');
const SUBSCRIBERS_FILE = path.join(DATA_DIR, 'subscribers.json');

async function initializeData() {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    
    try {
      await fs.access(CAMPAIGNS_FILE);
    } catch {
      await fs.writeFile(CAMPAIGNS_FILE, JSON.stringify([]));
    }
    
    try {
      await fs.access(CLICKS_FILE);
    } catch {
      await fs.writeFile(CLICKS_FILE, JSON.stringify([]));
    }
    
    try {
      await fs.access(SUBSCRIBERS_FILE);
    } catch {
      await fs.writeFile(SUBSCRIBERS_FILE, JSON.stringify([]));
    }
  } catch (error) {
    console.error('Error initializing data:', error);
  }
}

async function readJSON(filePath) {
  try {
    const data = await fs.readFile(filePath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error(`Error reading ${filePath}:`, error);
    return [];
  }
}

async function writeJSON(filePath, data) {
  try {
    await fs.writeFile(filePath, JSON.stringify(data, null, 2));
    return true;
  } catch (error) {
    console.error(`Error writing ${filePath}:`, error);
    return false;
  }
}

// ==================== CAMPAIGN ROUTES ====================

app.get('/api/campaigns', async (req, res) => {
  try {
    const campaigns = await readJSON(CAMPAIGNS_FILE);
    res.json(campaigns);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch campaigns' });
  }
});

app.get('/api/campaigns/:id', async (req, res) => {
  try {
    const campaigns = await readJSON(CAMPAIGNS_FILE);
    const campaign = campaigns.find(c => c.id === req.params.id);
    
    if (campaign) {
      res.json(campaign);
    } else {
      res.status(404).json({ error: 'Campaign not found' });
    }
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch campaign' });
  }
});

app.post('/api/campaigns/create', async (req, res) => {
  try {
    const campaigns = await readJSON(CAMPAIGNS_FILE);
    
    const newCampaign = {
      id: Date.now().toString(),
      ...req.body,
      clicks: 0,
      impressions: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    campaigns.push(newCampaign);
    await writeJSON(CAMPAIGNS_FILE, campaigns);
    
    res.json({
      success: true,
      campaign: newCampaign
    });
  } catch (error) {
    console.error('Error creating campaign:', error);
    res.status(500).json({ error: 'Failed to create campaign' });
  }
});

app.put('/api/campaigns/:id', async (req, res) => {
  try {
    const campaigns = await readJSON(CAMPAIGNS_FILE);
    const index = campaigns.findIndex(c => c.id === req.params.id);
    
    if (index !== -1) {
      campaigns[index] = {
        ...campaigns[index],
        ...req.body,
        updatedAt: new Date().toISOString()
      };
      
      await writeJSON(CAMPAIGNS_FILE, campaigns);
      
      res.json({
        success: true,
        campaign: campaigns[index]
      });
    } else {
      res.status(404).json({ error: 'Campaign not found' });
    }
  } catch (error) {
    res.status(500).json({ error: 'Failed to update campaign' });
  }
});

app.delete('/api/campaigns/:id', async (req, res) => {
  try {
    const campaigns = await readJSON(CAMPAIGNS_FILE);
    const filteredCampaigns = campaigns.filter(c => c.id !== req.params.id);
    
    if (filteredCampaigns.length < campaigns.length) {
      await writeJSON(CAMPAIGNS_FILE, filteredCampaigns);
      res.json({
        success: true,
        message: 'Campaign deleted successfully'
      });
    } else {
      res.status(404).json({ error: 'Campaign not found' });
    }
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete campaign' });
  }
});

// ==================== CLICK TRACKING ====================

app.post('/api/track/click', async (req, res) => {
  try {
    const clicks = await readJSON(CLICKS_FILE);
    const campaigns = await readJSON(CAMPAIGNS_FILE);
    
    const newClick = {
      id: Date.now().toString(),
      ...req.body,
      timestamp: new Date().toISOString()
    };
    
    clicks.push(newClick);
    await writeJSON(CLICKS_FILE, clicks);
    
    const campaignIndex = campaigns.findIndex(c => c.id === req.body.campaignId);
    if (campaignIndex !== -1) {
      campaigns[campaignIndex].clicks = (campaigns[campaignIndex].clicks || 0) + 1;
      await writeJSON(CAMPAIGNS_FILE, campaigns);
    }
    
    res.json({ message: 'Click tracked successfully' });
  } catch (error) {
    console.error('Error tracking click:', error);
    res.status(500).json({ error: 'Failed to track click' });
  }
});

app.post('/api/track/impression', async (req, res) => {
  try {
    const campaigns = await readJSON(CAMPAIGNS_FILE);
    const campaignIndex = campaigns.findIndex(c => c.id === req.body.campaignId);
    
    if (campaignIndex !== -1) {
      campaigns[campaignIndex].impressions = (campaigns[campaignIndex].impressions || 0) + 1;
      await writeJSON(CAMPAIGNS_FILE, campaigns);
      res.json({ message: 'Impression tracked successfully' });
    } else {
      res.status(404).json({ error: 'Campaign not found' });
    }
  } catch (error) {
    console.error('Error tracking impression:', error);
    res.status(500).json({ error: 'Failed to track impression' });
  }
});

// ==================== STATISTICS ====================

app.get('/api/campaigns/stats', async (req, res) => {
  try {
    const campaigns = await readJSON(CAMPAIGNS_FILE);
    const clicks = await readJSON(CLICKS_FILE);
    
    const stats = {
      totalCampaigns: campaigns.length,
      activeCampaigns: campaigns.filter(c => c.status === 'active').length,
      totalClicks: campaigns.reduce((sum, c) => sum + (c.clicks || 0), 0),
      totalImpressions: campaigns.reduce((sum, c) => sum + (c.impressions || 0), 0)
    };
    
    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch statistics' });
  }
});

app.get('/api/campaigns/:id/analytics', async (req, res) => {
  try {
    const clicks = await readJSON(CLICKS_FILE);
    const campaignClicks = clicks.filter(c => c.campaignId === req.params.id);
    
    const clicksByAction = campaignClicks.reduce((acc, click) => {
      acc[click.action] = (acc[click.action] || 0) + 1;
      return acc;
    }, {});
    
    const clicksByDate = campaignClicks.reduce((acc, click) => {
      const date = new Date(click.timestamp).toLocaleDateString();
      acc[date] = (acc[date] || 0) + 1;
      return acc;
    }, {});
    
    res.json({
      totalClicks: campaignClicks.length,
      clicksByAction,
      clicksByDate,
      recentClicks: campaignClicks.slice(-10).reverse()
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch analytics' });
  }
});

// ==================== SUBSCRIBER ROUTES ====================

app.get('/api/subscribers', async (req, res) => {
  try {
    const subscribers = await readJSON(SUBSCRIBERS_FILE);
    res.json({ subscribers });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch subscribers' });
  }
});

app.post('/api/subscribers/add', async (req, res) => {
  try {
    const subscribers = await readJSON(SUBSCRIBERS_FILE);
    const { subscription, userAgent, browser, os, device } = req.body;
    
    const existingIndex = subscribers.findIndex(
      sub => sub.endpoint === subscription?.endpoint
    );
    
    if (existingIndex >= 0) {
      subscribers[existingIndex] = {
        ...subscribers[existingIndex],
        updatedAt: new Date().toISOString()
      };
    } else {
      const newSubscriber = {
        id: Date.now().toString(),
        endpoint: subscription?.endpoint,
        subscription,
        userAgent,
        browser,
        os,
        device,
        subscribedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      subscribers.push(newSubscriber);
    }
    
    await writeJSON(SUBSCRIBERS_FILE, subscribers);
    res.json({ success: true, message: 'Subscriber added successfully' });
  } catch (error) {
    console.error('Error adding subscriber:', error);
    res.status(500).json({ error: 'Failed to add subscriber' });
  }
});

app.post('/api/send-bulk-notification', async (req, res) => {
  try {
    const { subscriberIds, notification } = req.body;
    const subscribers = await readJSON(SUBSCRIBERS_FILE);
    
    const selectedSubscribers = subscribers.filter(sub => 
      subscriberIds.includes(sub.id) || subscriberIds.includes(sub.endpoint)
    );
    
    console.log(`Sending notification to ${selectedSubscribers.length} subscribers:`, notification);
    
    const campaigns = await readJSON(CAMPAIGNS_FILE);
    const newCampaign = {
      id: Date.now().toString(),
      title: notification.title,
      body: notification.body,
      url: notification.url || '',
      type: 'bulk',
      recipientCount: selectedSubscribers.length,
      clicks: 0,
      impressions: 0,
      createdAt: new Date().toISOString(),
      status: 'sent'
    };
    campaigns.push(newCampaign);
    await writeJSON(CAMPAIGNS_FILE, campaigns);
    
    res.json({ 
      success: true, 
      message: `Notification sent to ${selectedSubscribers.length} subscribers`,
      campaignId: newCampaign.id
    });
  } catch (error) {
    console.error('Error sending bulk notification:', error);
    res.status(500).json({ error: 'Failed to send bulk notification' });
  }
});

// ==================== HEALTH CHECK ====================

app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ==================== START SERVER ====================

async function startServer() {
  await initializeData();
  
  app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📊 API endpoints:`);
    console.log(`   - GET    /api/campaigns`);
    console.log(`   - GET    /api/campaigns/:id`);
    console.log(`   - POST   /api/campaigns/create`);
    console.log(`   - PUT    /api/campaigns/:id`);
    console.log(`   - DELETE /api/campaigns/:id`);
    console.log(`   - POST   /api/track/click`);
    console.log(`   - POST   /api/track/impression`);
    console.log(`   - GET    /api/campaigns/stats`);
    console.log(`   - GET    /api/campaigns/:id/analytics`);
    console.log(`   - GET    /api/subscribers`);
    console.log(`   - POST   /api/subscribers/add`);
    console.log(`   - POST   /api/send-bulk-notification`);
  });
}

startServer();
