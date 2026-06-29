const fs = require('fs');
const path = require('path');
const axios = require('axios');
const cheerio = require('cheerio');
const { PrismaClient } = require('@prisma/client');

// Initialize Prisma
const prisma = new PrismaClient();

// Helper to manually load environment variables
function loadEnv() {
  for (const file of ['.env', '.env.local']) {
    const p = path.join(process.cwd(), file);
    if (fs.existsSync(p)) {
      const lines = fs.readFileSync(p, 'utf-8').split('\n');
      for (const line of lines) {
        const match = line.match(/^\s*([\w.\-]+)\s*=\s*(.*)?\s*$/);
        if (match) {
          const key = match[1];
          let val = (match[2] || '').trim();
          if (val.startsWith('"') && val.endsWith('"')) val = val.slice(1, -1);
          if (val.startsWith("'") && val.endsWith("'")) val = val.slice(1, -1);
          process.env[key] = val;
        }
      }
    }
  }
}
loadEnv();

// Helper to clean HTML contents to plain text
function cleanHtmlToText(html) {
  const $ = cheerio.load(html);
  $('script, style, nav, footer, header, head, iframe, form, noscript').remove();
  const text = $('body').text();
  return text.replace(/\s+/g, ' ').trim();
}

// Perform a keyless web search query via DuckDuckGo HTML interface to supplement data
async function duckDuckGoSearch(query) {
  try {
    const url = `https://html.duckduckgo.com/html/?q=${encodeURIComponent(query)}`;
    const response = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36'
      }
    });
    const $ = cheerio.load(response.data);
    const snippets = [];
    $('.result__snippet').each((i, el) => {
      if (snippets.length < 5) {
        snippets.push($(el).text().trim());
      }
    });
    console.log(`Web search returned ${snippets.length} snippets.`);
    return snippets.join('\n');
  } catch (err) {
    console.warn('Web search fallback request failed:', err.message);
    return '';
  }
}

// Call Google Gemini 1.5 Flash API to parse webpage text into structured JSON schema
async function callGemini(promptText) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY environment variable is not defined.');
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite:generateContent?key=${apiKey}`;
  const requestBody = {
    contents: [
      {
        parts: [
          { text: promptText }
        ]
      }
    ],
    generationConfig: {
      responseMimeType: 'application/json'
    }
  };

  try {
    const response = await axios.post(url, requestBody, {
      headers: { 'Content-Type': 'application/json' }
    });

    let rawText = response.data.candidates[0].content.parts[0].text.trim();
    console.log('Gemini raw output:', rawText);
    
    // Clean markdown code block wraps (like ```json ... ```) if returned by the LLM
    if (rawText.startsWith('```')) {
      rawText = rawText.replace(/^```json\s*/i, '').replace(/```\s*$/, '').trim();
    }
    
    return JSON.parse(rawText);
  } catch (err) {
    if (err.response) {
      console.error('Gemini API request failed with status:', err.response.status);
      console.error('Gemini API Error Response payload:', JSON.stringify(err.response.data));
    }
    throw err;
  }
}

// Main AI crawler logic
async function runAiCrawler(targetUrl, partnerId) {
  console.log(`\nStarting AI crawler on: ${targetUrl}`);
  
  let mainHtml;
  if (fs.existsSync(targetUrl)) {
    console.log(`Reading local HTML file from: ${targetUrl}`);
    mainHtml = fs.readFileSync(targetUrl, 'utf-8');
  } else {
    // 1. Fetch main page HTML
    const mainResponse = await axios.get(targetUrl, {
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Antigravity/1.0' }
    });
    mainHtml = mainResponse.data;
  }
  const mainText = cleanHtmlToText(mainHtml);
  
  // 2. Discover and crawl subpage/tab links (same domain and path prefix)
  const subpageUrls = new Set();
  if (!fs.existsSync(targetUrl)) {
    const $ = cheerio.load(mainHtml);
    const parsedUrl = new URL(targetUrl);
    
    $('a').each((i, el) => {
      const href = $(el).attr('href');
      if (href) {
        try {
          const fullUrl = new URL(href, targetUrl);
          // Only crawl links belonging to same domain and path prefix (e.g. same senior project)
          if (fullUrl.hostname === parsedUrl.hostname && fullUrl.pathname.startsWith(parsedUrl.pathname.substring(0, parsedUrl.pathname.lastIndexOf('/')))) {
            if (fullUrl.href !== targetUrl && subpageUrls.size < 5) {
              subpageUrls.add(fullUrl.href);
            }
          }
        } catch (e) {
          // Ignore invalid URLs
        }
      }
    });
  }

  let aggregatedText = `MAIN PAGE TEXT CONTENT:\n${mainText}\n\n`;

  // Fetch subpage contents
  for (const subUrl of subpageUrls) {
    try {
      console.log(`Crawling subpage tab: ${subUrl}`);
      const subResponse = await axios.get(subUrl, {
        headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Antigravity/1.0' },
        timeout: 8000
      });
      const subText = cleanHtmlToText(subResponse.data);
      aggregatedText += `SUBPAGE (${subUrl}) TEXT CONTENT:\n${subText}\n\n`;
    } catch (err) {
      console.warn(`Failed to crawl tab ${subUrl}:`, err.message);
    }
  }

  // 3. Compile prompt for Gemini
  const prompt = `You are an expert data extraction bot. Your task is to analyze the text content of a senior living facility website or service provider website and extract all relevant details into a structured JSON format matching our database schema.

Determine the category of this listing:
- REAL_ESTATE: For physical senior housing communities, retirement villages, and assisted living centers.
- HOME_SERVICE: For home-delivered medical and non-medical services (e.g. diagnostics, caretaker assistance, physiotherapy, cabs, ambulance, emotional support).
- MEDIA: For senior-specific content, articles, podcasts, YouTube video channels, and local meets/events.

Here is the database schema expectations:
- listingType: String (Must be either "REAL_ESTATE", "HOME_SERVICE", or "MEDIA")
- serviceSubcategory: String or null (Required if listingType is HOME_SERVICE or MEDIA. Choose from: "Diagnostics", "Physiotherapy", "Ambulance", "Taxi", "Companion", "Entertainment")
- title: String (Facility, Company, or Content title)
- description: String (Paragraph summarizing the offering, services, or article context)
- address: String (Street address details, e.g. where the office/home is located)
- city: String
- state: String
- zipCode: String
- latitude: Float (or 12.9716 if missing)
- longitude: Float (or 80.2707 if missing)
- contactPhone: String or null (phone number, e.g. +91 99999 99999)
- contactEmail: String or null
- websiteUrl: String (source website link)
- mediaUrl: String or null (Curated external resource link for podcasts, YouTube channels, blog articles. E.g. YouTube video URL if content category)
- eventDate: String or null (ISO Date string if listingType is MEDIA and represents a specific local group meet or event, otherwise null)
- transactionType: String (For Real Estate, "Buy", "Rent", or "Care". Defaults to "Care")
- mainImageUrl: String or null (URL to a listing banner/main image)
- facilities: Array of objects (For Real Estate, with key: facilityName e.g. "Library", "Dining Hall")
- services: Array of objects (With keys: serviceName, category which must be "Medical", "Food", or "Care")
- rules: Array of objects (For Real Estate, e.g. ruleName "Smoking Allowed", allowed: Boolean)
- nearby: Array of objects (For Real Estate, e.g. placeName "Metro Station", placeType "Transportation", distanceKm)
- serviceItems: Array of objects (Required for HOME_SERVICE, containing pricing menu items):
    * name: String (e.g. "Full Body Scan", "Physiotherapy Session", "Half-Day Caretaker")
    * price: Float
    * unit: String (e.g. "per test", "per session", "per hour", "per day")
    * category: String (Must be either "Medical", "Travel", or "Care")
- rooms: Array of objects (Required for REAL_ESTATE, representing rooms):
    * name: String (e.g. "1 BHK Suite", "Standard Single Room")
    * capacity: Integer
    * beds: Integer
    * squareFootage: Float
    * basePrice: Float

Analyze the following website text content and output a clean JSON payload mapping to this format. Do not add any markdown formatting, only output the raw JSON object.

WEBSITE TEXT CONTENT:
${aggregatedText}`;

  console.log('Sending text payload to Gemini for processing...');
  let listingData = await callGemini(prompt);
  if (Array.isArray(listingData)) {
    listingData = listingData[0];
  }

  // 4. Fallback Google Search for missing critical parameters (contacts or coordinates)
  if (!listingData || !listingData.contactPhone || listingData.contactPhone === '+91 99999 99999' || !listingData.address) {
    const searchQuery = `${(listingData && listingData.title) || 'Senior Living'} ${(listingData && listingData.city) || ''} contact number phone address`;
    console.log(`Contact details missing or default. Triggering keyless search query: "${searchQuery}"`);
    const searchSnippets = await duckDuckGoSearch(searchQuery);
    
    if (searchSnippets) {
      const searchPrompt = `You are a data validation bot. Here is the JSON details we extracted for a senior living facility:
${JSON.stringify(listingData, null, 2)}

Here are some web snippets from Google search results regarding this facility:
${searchSnippets}

Based on the Google search snippets, update the JSON object with the correct contactPhone, contactEmail, address, and coordinates (latitude, longitude) if found. Return only the updated JSON object.`;
      
      console.log('Updating JSON details using search result snippets...');
      let updatedData = await callGemini(searchPrompt);
      if (Array.isArray(updatedData)) {
        updatedData = updatedData[0];
      }
      if (updatedData) {
        listingData = updatedData;
      }
    }
  }

  // 5. Save/insert details to MariaDB using Prisma client
  console.log(`\nImporting AI-parsed facility: "${listingData.title}"...`);
  
  const listing = await prisma.listing.create({
    data: {
      partnerId,
      title: listingData.title || 'Senior Living Facility',
      description: listingData.description || 'Verified senior living community.',
      address: listingData.address || 'India',
      city: listingData.city || 'Chennai',
      state: listingData.state || 'Tamil Nadu',
      zipCode: listingData.zipCode || '600001',
      latitude: parseFloat(listingData.latitude) || 12.9716,
      longitude: parseFloat(listingData.longitude) || 80.2707,
      contactPhone: listingData.contactPhone || '+91 99999 99999',
      contactEmail: listingData.contactEmail || 'contact@gosenior.online',
      websiteUrl: targetUrl,
      isMapsVerified: true,
      transactionType: listingData.transactionType || 'Care',
      mainImageUrl: listingData.mainImageUrl || 'https://www.goatsenior.com/wp-content/uploads/2024/01/banner2.jpg',
      galleryUrls: JSON.stringify([]),
      
      // Multi-vertical fields
      listingType: listingData.listingType || 'REAL_ESTATE',
      serviceSubcategory: listingData.serviceSubcategory || null,
      mediaUrl: listingData.mediaUrl || null,
      eventDate: listingData.eventDate ? new Date(listingData.eventDate) : null,

      facilities: {
        create: (listingData.facilities || []).map(f => ({
          facilityName: f.facilityName,
          iconSlug: f.facilityName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
          isPremium: false
        }))
      },
      services: {
        create: (listingData.services || []).map(s => ({
          serviceName: s.serviceName,
          category: s.category || 'Care',
          isIncluded: true
        }))
      },
      rules: {
        create: (listingData.rules || []).map(r => ({
          ruleName: r.ruleName,
          allowed: r.allowed !== false
        }))
      },
      nearby: {
        create: (listingData.nearby || []).map(n => ({
          placeName: n.placeName,
          placeType: n.placeType || 'Transportation',
          distanceKm: parseFloat(n.distanceKm) || 1.0
        }))
      },
      serviceItems: {
        create: (listingData.serviceItems || []).map(item => ({
          name: item.name,
          price: parseFloat(item.price) || 0,
          unit: item.unit || 'per session',
          category: item.category || 'Care'
        }))
      }
    }
  });

  let roomsCreated = 0;
  // Create rooms/units ONLY for Real Estate listings
  if (listing.listingType === 'REAL_ESTATE') {
    const roomsToCreate = listingData.rooms || [
      { name: 'Standard Suite', capacity: 2, beds: 1, squareFootage: 450, basePrice: 1200 }
    ];

    for (const r of roomsToCreate) {
      await prisma.room.create({
        data: {
          listingId: listing.id,
          name: r.name,
          capacity: parseInt(r.capacity) || 2,
          beds: parseInt(r.beds) || 1,
          squareFootage: parseFloat(r.squareFootage) || 450,
          basePrice: parseFloat(r.basePrice) || 1200,
          availabilities: {
            create: [
              {
                availableFrom: new Date(),
                availableTo: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
                isBlocked: false
              }
            ]
          }
        }
      });
    }
    roomsCreated = roomsToCreate.length;
  }

  console.log(`Successfully imported listing "${listing.title}" with ID: ${listing.id}`);
  return { title: listing.title, roomsCount: roomsCreated };
}

// Fallback basic parser if Gemini key is missing
async function runBasicFallbackCrawler(targetUrl, partnerId) {
  console.log('Gemini API key missing. Falling back to basic selector crawler.');
  // Fetch page
  const response = await axios.get(targetUrl, {
    headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Antigravity/1.0' }
  });
  const html = response.data;
  const $ = cheerio.load(html);
  
  const title = cleanText($('h1').first().text()) || 'Senior Living Facility';
  const description = cleanText($('p').first().text()) || 'Verified senior living community.';
  const address = cleanText($('.address, .location').first().text()) || 'Chennai, India';
  
  const listing = await prisma.listing.create({
    data: {
      partnerId,
      title,
      description,
      address,
      city: 'Chennai',
      state: 'Tamil Nadu',
      zipCode: '600001',
      latitude: 12.9716,
      longitude: 80.2707,
      contactPhone: '+91 99999 99999',
      contactEmail: 'contact@gosenior.online',
      websiteUrl: targetUrl,
      isMapsVerified: true,
      transactionType: 'Care',
      mainImageUrl: 'https://www.goatsenior.com/wp-content/uploads/2024/01/banner2.jpg',
      galleryUrls: JSON.stringify([])
    }
  });

  await prisma.room.create({
    data: {
      listingId: listing.id,
      name: 'Standard Care Room',
      capacity: 2,
      beds: 1,
      squareFootage: 350,
      basePrice: 1000,
      availabilities: {
        create: [{ availableFrom: new Date(), availableTo: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), isBlocked: false }]
      }
    }
  });

  console.log(`Successfully imported listing "${title}" with basic fallback.`);
  return { title, roomsCount: 1 };
}

// Helper to clean text
function cleanText(text) {
  return text ? text.replace(/\s+/g, ' ').trim() : '';
}

// Main CLI entrypoint
async function main() {
  const args = process.argv.slice(2);
  const localIndex = args.indexOf('--local');
  
  try {
    let partner = await prisma.user.findFirst({
      where: { email: 'sarutheck@gmail.com' }
    });

    if (!partner) {
      partner = await prisma.user.create({
        data: {
          businessName: 'GOAT Senior Admin',
          email: 'sarutheck@gmail.com',
          isAdmin: true
        }
      });
    }

    const url = args[0] || 'https://www.ashianahousing.com/senior-living-india/chennai/ashiana-shubham-maraimalai-nagar-gst-road';
    
    let result;
    const apiKey = process.env.GEMINI_API_KEY;
    const isKeyActive = apiKey && apiKey !== 'your-gemini-api-key' && apiKey.trim() !== '';
    
    if (isKeyActive) {
      result = await runAiCrawler(url, partner.id);
    } else {
      result = await runBasicFallbackCrawler(url, partner.id);
    }
    
    console.log(`\nImport Summary: Seeding complete for "${result.title}"`);
  } catch (err) {
    console.error('Crawler process failed:', err.message);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

if (require.main === module) {
  main();
}

module.exports = { runAiCrawler, runBasicFallbackCrawler };
