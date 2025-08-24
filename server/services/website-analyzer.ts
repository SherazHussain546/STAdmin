import fetch from 'node-fetch';
import * as cheerio from 'cheerio';

export interface WebsiteAnalysis {
  title: string;
  description: string;
  businessType: string;
  services: string[];
  techNeeds: string[];
  keyContent: string;
  contactInfo: {
    email?: string;
    phone?: string;
    address?: string;
  };
  hasOnlineBooking: boolean;
  hasEcommerce: boolean;
  hasLivechat: boolean;
  socialMedia: string[];
  technologies: string[];
}

export async function analyzeWebsite(url: string): Promise<WebsiteAnalysis> {
  try {
    // Ensure URL has protocol
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      url = 'https://' + url;
    }

    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
      }
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const html = await response.text();
    const $ = cheerio.load(html);

    // Extract basic information
    const title = $('title').text().trim() || $('h1').first().text().trim() || 'No title found';
    const description = $('meta[name="description"]').attr('content') || 
                       $('meta[property="og:description"]').attr('content') || 
                       $('p').first().text().trim().substring(0, 200) || 'No description found';

    // Extract key content for analysis
    const bodyText = $('body').text().replace(/\s+/g, ' ').trim();
    const keyContent = bodyText.substring(0, 1000); // First 1000 chars for analysis

    // Detect business type and services
    const pageText = bodyText.toLowerCase();
    let businessType = 'General Business';
    const services: string[] = [];

    // Business type detection
    if (pageText.includes('restaurant') || pageText.includes('food') || pageText.includes('menu')) {
      businessType = 'Restaurant/Food Service';
      if (pageText.includes('delivery')) services.push('Food Delivery');
      if (pageText.includes('catering')) services.push('Catering');
    } else if (pageText.includes('hotel') || pageText.includes('accommodation') || pageText.includes('booking')) {
      businessType = 'Hospitality';
      if (pageText.includes('reservation')) services.push('Room Reservations');
    } else if (pageText.includes('retail') || pageText.includes('shop') || pageText.includes('store')) {
      businessType = 'Retail';
      if (pageText.includes('online') || pageText.includes('ecommerce')) services.push('Online Sales');
    } else if (pageText.includes('clinic') || pageText.includes('doctor') || pageText.includes('medical')) {
      businessType = 'Healthcare';
      if (pageText.includes('appointment')) services.push('Appointment Booking');
    }

    // Detect technology needs
    const techNeeds: string[] = [];
    
    // Check for outdated design indicators
    if ($('table[width]').length > 0 || $('font').length > 0) {
      techNeeds.push('Website Modernization');
    }
    
    // Check mobile responsiveness
    if (!$('meta[name="viewport"]').length) {
      techNeeds.push('Mobile Optimization');
    }

    // Detect existing technologies
    const technologies: string[] = [];
    if ($('script[src*="jquery"]').length) technologies.push('jQuery');
    if ($('script[src*="react"]').length) technologies.push('React');
    if ($('script[src*="angular"]').length) technologies.push('Angular');
    if ($('script[src*="vue"]').length) technologies.push('Vue.js');
    if ($('script[src*="wordpress"]').length || pageText.includes('wp-content')) technologies.push('WordPress');

    // Check for specific features
    const hasOnlineBooking = pageText.includes('book now') || pageText.includes('schedule') || pageText.includes('appointment');
    const hasEcommerce = pageText.includes('add to cart') || pageText.includes('shop now') || pageText.includes('buy now');
    const hasLivechat = $('script[src*="livechat"]').length > 0 || $('script[src*="zendesk"]').length > 0 || pageText.includes('live chat');

    // Extract contact information
    const contactInfo: WebsiteAnalysis['contactInfo'] = {};
    
    // Email detection
    const emailMatch = bodyText.match(/[\w\.-]+@[\w\.-]+\.\w+/);
    if (emailMatch) contactInfo.email = emailMatch[0];

    // Phone detection
    const phoneMatch = bodyText.match(/\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/);
    if (phoneMatch) contactInfo.phone = phoneMatch[0];

    // Social media detection
    const socialMedia: string[] = [];
    if ($('a[href*="facebook.com"]').length) socialMedia.push('Facebook');
    if ($('a[href*="twitter.com"]').length) socialMedia.push('Twitter');
    if ($('a[href*="linkedin.com"]').length) socialMedia.push('LinkedIn');
    if ($('a[href*="instagram.com"]').length) socialMedia.push('Instagram');

    // Determine additional tech needs based on analysis
    if (!hasOnlineBooking && (businessType === 'Healthcare' || businessType === 'Hospitality')) {
      techNeeds.push('Online Booking System');
    }
    
    if (!hasEcommerce && businessType === 'Retail') {
      techNeeds.push('E-commerce Platform');
    }
    
    if (!hasLivechat) {
      techNeeds.push('Customer Support Chat');
    }
    
    if (socialMedia.length === 0) {
      techNeeds.push('Social Media Integration');
    }

    if ($('script[src*="google-analytics"]').length === 0 && $('script[src*="gtag"]').length === 0) {
      techNeeds.push('Analytics Implementation');
    }

    return {
      title,
      description,
      businessType,
      services,
      techNeeds,
      keyContent,
      contactInfo,
      hasOnlineBooking,
      hasEcommerce,
      hasLivechat,
      socialMedia,
      technologies
    };

  } catch (error) {
    console.error(`Error analyzing website ${url}:`, error);
    
    // Return basic fallback analysis
    return {
      title: 'Website Analysis Failed',
      description: 'Unable to analyze website content',
      businessType: 'Unknown',
      services: [],
      techNeeds: ['Website Analysis', 'Technical Consultation'],
      keyContent: '',
      contactInfo: {},
      hasOnlineBooking: false,
      hasEcommerce: false,
      hasLivechat: false,
      socialMedia: [],
      technologies: []
    };
  }
}