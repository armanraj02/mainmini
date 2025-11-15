// @/lib/actions.ts
'use server';
import { generalChat } from '@/ai/flows/general-chat';
import { classifyQuery, fetchWeatherForLocation, fetchCommodityPrices } from '@/ai/flows/query-classifier';

// Function to ensure every bullet point is on its own line
function ensureBulletLineBreaks(text: string): string {
  // Split by lines first
  let lines = text.split('\n');
  let result: string[] = [];
  
  for (let line of lines) {
    line = line.trim();
    if (!line) {
      result.push('');
      continue;
    }
    
    // If line contains multiple bullets, split them
    if (line.match(/•.*•/)) {
      // Split by bullet character
      const parts = line.split(/(?=•)/);
      for (const part of parts) {
        const cleaned = part.trim();
        if (cleaned) {
          result.push(cleaned);
        }
      }
    } else if (line.startsWith('•')) {
      // Single bullet - ensure it's on its own line
      result.push(line);
    } else if (line.startsWith('**') && line.endsWith('**')) {
      // Section header
      result.push('');
      result.push(line);
    } else {
      // Regular text
      result.push(line);
    }
  }
  
  // Join with newlines and clean up
  return result
    .join('\n')
    .replace(/\n{3,}/g, '\n\n') // Max 2 consecutive newlines
    .replace(/(•[^\n]+)([^\n•\*])/g, '$1\n$2') // Ensure bullet followed by newline if not already
    .trim();
}

// Function to simplify technical language to user-friendly terms
function simplifyLanguage(text: string): string {
  const replacements: [RegExp, string][] = [
    [/\bsupplemental irrigation\b/gi, 'watering'],
    [/\birrigation\b/gi, 'watering'],
    [/\bpathogen\b/gi, 'disease'],
    [/\bpathogen development\b/gi, 'disease'],
    [/\bpathogen proliferation\b/gi, 'disease spread'],
    [/\bfungal proliferation\b/gi, 'fungus growth'],
    [/\bfungal and bacterial diseases\b/gi, 'diseases'],
    [/\bfungicide applications\b/gi, 'spraying fungicide'],
    [/\bprophylactic\b/gi, 'preventive'],
    [/\bexpedite harvest\b/gi, 'harvest quickly'],
    [/\bexpedite\b/gi, 'do quickly'],
    [/\bsuspend\b/gi, 'stop'],
    [/\bimplement\b/gi, 'do'],
    [/\bmonitor\b/gi, 'check'],
    [/\bscout\b/gi, 'check'],
    [/\bscouting\b/gi, 'checking'],
    [/\bverify\b/gi, 'check'],
    [/\bensure\b/gi, 'make sure'],
    [/\bprioritize\b/gi, 'focus on'],
    [/\bconsider\b/gi, 'think about'],
    [/\bnecessitating\b/gi, 'needs'],
    [/\bimpending\b/gi, 'coming'],
    [/\banticipated\b/gi, 'expected'],
    [/\bforecasted\b/gi, 'expected'],
    [/\bpredicted\b/gi, 'expected'],
    [/\bmoisture-sensitive\b/gi, 'sensitive to water'],
    [/\bwaterlogging\b/gi, 'too much water'],
    [/\badequate\b/gi, 'enough'],
    [/\badequate drainage\b/gi, 'good drainage'],
    [/\bmitigate\b/gi, 'prevent'],
    [/\bproliferation\b/gi, 'spread'],
    [/\bhorticultural crops\b/gi, 'garden crops'],
    [/\bquick-maturing\b/gi, 'fast-growing'],
    [/\bwater-resistant\b/gi, 'water-tolerant'],
    [/\bpost-harvest spoilage\b/gi, 'spoilage after harvest'],
    [/\bpost-harvest\b/gi, 'after harvest'],
  ];
  
  let simplified = text;
  for (const [pattern, replacement] of replacements) {
    simplified = simplified.replace(pattern, replacement);
  }
  
  return simplified;
}

// Function to convert paragraphs to bullet points for weather responses
function convertParagraphsToBullets(text: string): string {
  // First, handle the opening summary paragraph
  let lines = text.split('\n');
  let result = '';
  let inSection = false;
  let currentSection = '';
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    
    // Skip empty lines
    if (!line) {
      if (currentSection) {
        result += '\n';
      }
      continue;
    }
    
    // Check if it's a section header
    if (line.startsWith('**') && line.endsWith('**')) {
      // Process previous section if exists
      if (currentSection) {
        result += convertSectionToBullets(currentSection) + '\n\n';
        currentSection = '';
      }
      result += line + '\n';
      inSection = true;
      continue;
    }
    
    // If we're in a section, collect content
    if (inSection) {
      // Check if line already has bullet points
      if (line.match(/^[\s]*[•\-\*]/)) {
        // Ensure bullet point is on its own line - trim and add newline
        const cleaned = line.trim();
        // If multiple bullets on same line, split them
        if (cleaned.match(/•[^•]*•/)) {
          const bullets = cleaned.split(/(?=•)/).filter(b => b.trim());
          result += bullets.map(b => b.trim()).join('\n') + '\n';
        } else {
          result += cleaned + '\n';
        }
      } else {
        currentSection += (currentSection ? ' ' : '') + line;
      }
    } else {
      // Opening summary - keep it very short (max 15 words)
      const words = line.split(/\s+/);
      if (words.length > 15 || line.length > 100) {
        // Take first 12-15 words only, get the first complete sentence
        let shortSummary = '';
        let wordCount = 0;
        for (const word of words) {
          if (wordCount >= 15) break;
          shortSummary += (shortSummary ? ' ' : '') + word;
          wordCount++;
          // Stop at first sentence ending if found early
          if (word.match(/[.!?]$/) && wordCount >= 8) break;
        }
        // Remove trailing punctuation and add period
        const cleaned = shortSummary.replace(/[.,;:!?]+$/, '').trim() + '.';
        result += cleaned + '\n\n';
      } else {
        result += line + '\n\n';
      }
    }
  }
  
  // Process last section
  if (currentSection) {
    result += convertSectionToBullets(currentSection);
  }
  
  // Clean up and ensure proper line breaks - CRITICAL: Each bullet on its own line
  result = result
    // First, ensure every bullet point is on its own line
    .replace(/(•[^\n•]+)(\s+)(•)/g, '$1\n$3') // Separate bullets on same line
    .replace(/(•[^\n•]+)(\s+)(\*\*)/g, '$1\n\n$3') // Space before section headers
    .replace(/(•[^\n•]+)(\s+)([A-Z])/g, '$1\n\n$3') // Space before new sections
    // Ensure headers are properly spaced
    .replace(/\*\*([^*]+)\*\*\n+([^•\n])/g, '**$1**\n$2') // Header followed by content
    // Remove excessive newlines but keep single newlines between bullets
    .replace(/\n{3,}/g, '\n\n') // Max 2 newlines
    // Ensure opening summary is short
    .replace(/^([^\n]+)(\n\n\*\*)/, (match, summary, rest) => {
      const words = summary.split(/\s+/);
      if (words.length > 15 || summary.length > 100) {
        const short = words.slice(0, 15).join(' ').replace(/[.,;:!?]+$/, '') + '.';
        return short + rest;
      }
      return match;
    })
    // Final pass: ensure every bullet ends with newline
    .replace(/(•[^\n]+)([^\n•\*])/g, (match, bullet, rest) => {
      // If bullet doesn't end with newline, add one
      if (!bullet.endsWith('\n')) {
        return bullet + '\n' + rest;
      }
      return match;
    })
    // Clean up any remaining issues
    .replace(/\n\n\n+/g, '\n\n')
    .trim();
  
  return result;
}

// Helper function to convert a section's text to bullet points
function convertSectionToBullets(text: string): string {
  // Remove existing bullets if any
  text = text.replace(/^[\s]*[•\-\*]\s*/gm, '');
  
  // Split by sentences
  const sentences = text
    .split(/(?<=[.!?])\s+/)
    .map(s => s.trim())
    .filter(s => {
      // Filter out very short fragments and common starters
      return s.length > 15 && 
             !s.match(/^(and|or|but|the|a|an|this|that|these|those)\s+/i) &&
             !s.match(/^[,\-:;]/);
    });
  
  if (sentences.length === 0) {
    // If no sentences found, try splitting by commas for lists
    const items = text.split(/[,;]/).map(s => s.trim()).filter(s => s.length > 10);
    if (items.length > 1) {
      return items.map(item => `• ${item.charAt(0).toUpperCase() + item.slice(1)}`).join('\n');
    }
    return `• ${text.charAt(0).toUpperCase() + text.slice(1)}`;
  }
  
  // Convert to bullets - ensure each is on its own line with newline
  const bullets = sentences
    .map(s => {
      s = s.trim();
      // Remove trailing punctuation if it's not the end of sentence
      s = s.replace(/[.!?]+$/, '');
      // Capitalize
      if (s.length > 0) {
        s = s.charAt(0).toUpperCase() + s.slice(1);
        // Add period if missing
        if (!s.match(/[.!?]$/)) {
          s += '.';
        }
      }
      return s;
    })
    .filter(s => s.length > 0)
    .map(s => `• ${s}\n`); // Each bullet with newline at end
  
  return bullets.join(''); // Join with no separator since each has newline
}

export async function handleUserQuery(query: string, imageBase64?: string, conversationHistory?: Array<{role: 'user' | 'assistant', text: string}>) {
  console.log('handleUserQuery called:', { 
    hasQuery: !!query, 
    hasImage: !!imageBase64, 
    imageLength: imageBase64?.length || 0,
    imagePreview: imageBase64?.substring(0, 50) || 'none',
    imageType: typeof imageBase64,
    imageIsString: typeof imageBase64 === 'string',
    imageStartsWith: imageBase64?.substring(0, 30) || 'none'
  });

  // Validate image if provided
  if (imageBase64 && typeof imageBase64 !== 'string') {
    console.error('Invalid image type:', typeof imageBase64);
    return {
      success: false,
      message: 'Invalid image format. Please try uploading the image again.',
    };
  }

  // Check if image is a valid base64 data URL
  if (imageBase64 && !imageBase64.startsWith('data:image/')) {
    console.warn('Image does not start with data:image/, but proceeding anyway:', imageBase64.substring(0, 50));
  }

  if (!query && !imageBase64) {
    return {
      success: false,
      message: 'Please enter a query or upload an image.',
    };
  }

  try {
    // If there's a text query (not just an image), classify it to detect weather/price queries
    let enhancedQuery = query || 'Please analyze this image and provide agricultural insights.';
    let weatherData = '';
    let priceData = '';

    if (query && query.trim().length > 0) {
      try {
        // Classify the query
        const classification = await classifyQuery(query);
        console.log('Query classification:', classification);

        // Fetch weather data if it's a weather query
        if (classification.type === 'weather') {
          const location = classification.location || 'Delhi'; // Default to Delhi if no location specified
          console.log('Fetching weather for location:', location);
          try {
            weatherData = await fetchWeatherForLocation(location);
            console.log('Weather data fetched successfully, length:', weatherData.length);
            // Enhance the query with weather context - make it very explicit
            enhancedQuery = `SYSTEM INSTRUCTION: Format your response EXACTLY as shown. Use SIMPLE, EASY-TO-UNDERSTAND language. NO paragraphs - ONLY bullet points.

User Question: ${query}

Current weather in ${location}:

${weatherData}

REQUIRED FORMAT:

[ONE simple sentence - max 15 words, easy to understand]

**Crop Recommendations**
• [Simple, clear advice - max 20 words]
• [Simple, clear advice - max 20 words]
• [Simple, clear advice - max 20 words]

**Water Management**
• [Simple, clear advice - max 20 words]
• [Simple, clear advice - max 20 words]

**Disease Prevention**
• [Simple, clear advice - max 20 words]
• [Simple, clear advice - max 20 words]

**Harvest Timing**
• [Simple, clear advice - max 20 words]
• [Simple, clear advice - max 20 words]

**Important Precautions**
• [Simple, clear advice - max 20 words]
• [Simple, clear advice - max 20 words]

CRITICAL RULES - MAKE IT USER-FRIENDLY:
1. Use SIMPLE words - avoid technical jargon (say "fungus" not "pathogen", "water" not "irrigation", "disease" not "pathogen proliferation")
2. Opening summary = MAX 15 words, very simple sentence
3. Each bullet = ONE simple sentence (max 20 words)
4. Each bullet on its own line
5. Use everyday language farmers understand
6. Be direct and clear - no complex explanations
7. Reference weather numbers simply (e.g., "94% humidity" or "24°C temperature")
8. Use active voice ("Do this" not "This should be done")
9. Make it actionable and practical

EXAMPLES OF GOOD LANGUAGE:
✓ "Stop watering your crops because it's very humid"
✓ "Check your plants daily for signs of disease"
✓ "Harvest your crops before Friday's rain"
✗ "Suspend supplemental irrigation given the current mist"
✗ "Implement immediate fungicide applications on susceptible crops"
✗ "Expedite harvest of mature, rain-sensitive crops"

Begin your response using SIMPLE, EASY language that any farmer can understand.`;
          } catch (weatherError) {
            console.error('Error fetching weather:', weatherError);
            // Still try to answer, but note the weather fetch failed
            enhancedQuery = `${query}\n\nNote: Weather data could not be fetched, but please provide general agricultural advice for ${location}.`;
          }
        }

        // Fetch price data if it's a price query
        if (classification.type === 'price' && classification.commodity) {
          console.log('Fetching prices for commodity:', classification.commodity);
          priceData = await fetchCommodityPrices(classification.commodity);
          // Enhance the query with price context
          enhancedQuery = `${query}\n\n[Current Market Prices]\n${priceData}\n\nPlease provide agricultural advice based on these market prices.`;
        }
      } catch (classificationError) {
        console.error('Error in query classification or data fetching:', classificationError);
        // Continue with original query if classification fails
      }
    }

    // Ensure image is passed correctly
    const imageToSend = imageBase64 && typeof imageBase64 === 'string' ? imageBase64 : undefined;
    console.log('Calling generalChat with:', {
      hasMessage: !!enhancedQuery,
      hasImage: !!imageToSend,
      imageLength: imageToSend?.length || 0,
      hasWeatherData: !!weatherData,
      hasPriceData: !!priceData
    });
    
    const result = await generalChat({ 
      message: enhancedQuery,
      image: imageToSend,
      conversationHistory: conversationHistory
    });
    
    // Post-process response to convert paragraphs to bullet points for weather queries
    let processedMessage = result.reply;
    if (weatherData) {
      processedMessage = convertParagraphsToBullets(processedMessage);
      processedMessage = simplifyLanguage(processedMessage);
      // Final pass: ensure every bullet point is on its own line
      processedMessage = ensureBulletLineBreaks(processedMessage);
    }
    
    return {
      success: true,
      message: processedMessage,
    };
  } catch (error: any) {
    console.error('Error interpreting query:', error);
    
    // Provide more helpful error messages
    let errorMessage = 'Sorry, I had trouble processing your request.';
    
    if (error?.message?.includes('503') || error?.message?.includes('overloaded')) {
      errorMessage = 'The AI service is currently busy. Please try again in a few moments.';
    } else if (error?.message?.includes('API key') || error?.message?.includes('401') || error?.message?.includes('403')) {
      errorMessage = 'API configuration error. Please check your API key settings.';
    } else if (error?.message?.includes('429') || error?.message?.includes('rate limit')) {
      errorMessage = 'Too many requests. Please wait a moment and try again.';
    }
    
    return {
      success: false,
      message: errorMessage,
    };
  }
}
