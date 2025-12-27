// XMLTV EPG Parser - Performance Optimized
// Parses XMLTV format to extract current and next programs

export interface Program {
  channelId: string;
  title: string;
  description: string;
  start: Date;
  stop: Date;
  category?: string;
  icon?: string;
}

export interface ChannelEPG {
  current: Program | null;
  next: Program | null;
}

export interface EPGData {
  [channelId: string]: ChannelEPG;
}

// Parse XMLTV timestamp format: 20250715120000 +0000
function parseXMLTVTime(timeStr: string): Date {
  if (!timeStr) return new Date(0);
  
  // Extract date parts: YYYYMMDDHHmmss
  const cleanTime = timeStr.replace(/\s+/g, '');
  const year = parseInt(cleanTime.substring(0, 4), 10);
  const month = parseInt(cleanTime.substring(4, 6), 10) - 1;
  const day = parseInt(cleanTime.substring(6, 8), 10);
  const hour = parseInt(cleanTime.substring(8, 10), 10);
  const minute = parseInt(cleanTime.substring(10, 12), 10);
  const second = parseInt(cleanTime.substring(12, 14), 10) || 0;
  
  // Handle timezone offset if present
  const tzMatch = timeStr.match(/([+-]\d{4})/);
  let tzOffset = 0;
  if (tzMatch) {
    const tzStr = tzMatch[1];
    const tzHours = parseInt(tzStr.substring(0, 3), 10);
    const tzMins = parseInt(tzStr.substring(3, 5), 10);
    tzOffset = (tzHours * 60 + (tzHours >= 0 ? tzMins : -tzMins)) * 60000;
  }
  
  const date = new Date(Date.UTC(year, month, day, hour, minute, second));
  return new Date(date.getTime() - tzOffset);
}

// Extract text content between tags using regex (lightweight parsing)
function extractTagContent(xml: string, tagName: string): string {
  const regex = new RegExp(`<${tagName}[^>]*>([^<]*)</${tagName}>`, 'i');
  const match = xml.match(regex);
  return match ? decodeXMLEntities(match[1].trim()) : '';
}

// Extract attribute value
function extractAttribute(tag: string, attrName: string): string {
  const regex = new RegExp(`${attrName}="([^"]*)"`, 'i');
  const match = tag.match(regex);
  return match ? decodeXMLEntities(match[1]) : '';
}

// Decode XML entities
function decodeXMLEntities(str: string): string {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, num) => String.fromCharCode(parseInt(num, 10)));
}

// Parse a single <programme> tag
function parseProgramme(programmeXML: string): Program | null {
  try {
    // Extract the opening tag to get attributes
    const openTagMatch = programmeXML.match(/<programme([^>]*)>/i);
    if (!openTagMatch) return null;
    
    const openTag = openTagMatch[1];
    const start = extractAttribute(openTag, 'start');
    const stop = extractAttribute(openTag, 'stop');
    const channelId = extractAttribute(openTag, 'channel');
    
    if (!start || !channelId) return null;
    
    const startDate = parseXMLTVTime(start);
    const stopDate = stop ? parseXMLTVTime(stop) : new Date(startDate.getTime() + 3600000); // Default 1 hour
    
    // Extract content
    const title = extractTagContent(programmeXML, 'title');
    const description = extractTagContent(programmeXML, 'desc');
    const category = extractTagContent(programmeXML, 'category');
    
    // Extract icon if present
    const iconMatch = programmeXML.match(/<icon\s+src="([^"]*)"/i);
    const icon = iconMatch ? iconMatch[1] : undefined;
    
    return {
      channelId,
      title: title || 'Unknown Program',
      description: description || '',
      start: startDate,
      stop: stopDate,
      category,
      icon,
    };
  } catch (error) {
    console.error('Error parsing programme:', error);
    return null;
  }
}

// Main parsing function - performance optimized
export function parseXMLTV(xmlContent: string, channelIds: string[]): EPGData {
  const now = new Date();
  const epgData: EPGData = {};
  
  // Initialize EPG data for all channels
  channelIds.forEach(id => {
    epgData[id] = { current: null, next: null };
  });
  
  // Create a Set for faster channel lookup
  const channelIdSet = new Set(channelIds.map(id => id.toLowerCase()));
  
  // Find all programme tags using regex (more memory efficient than DOM parsing)
  const programmeRegex = /<programme[^>]*>[\s\S]*?<\/programme>/gi;
  let match;
  
  // Store all relevant programs per channel
  const channelPrograms: { [key: string]: Program[] } = {};
  
  while ((match = programmeRegex.exec(xmlContent)) !== null) {
    const programme = parseProgramme(match[0]);
    if (!programme) continue;
    
    const channelIdLower = programme.channelId.toLowerCase();
    
    // Check if this channel is in our list
    if (!channelIdSet.has(channelIdLower)) continue;
    
    // Only keep programs that are relevant (current or future, within 24 hours)
    const endTime = programme.stop.getTime();
    const startTime = programme.start.getTime();
    const nowTime = now.getTime();
    const maxFuture = nowTime + 24 * 60 * 60 * 1000; // 24 hours ahead
    
    // Skip past programs and programs too far in the future
    if (endTime < nowTime || startTime > maxFuture) continue;
    
    // Find the original channel ID (case-sensitive)
    const originalId = channelIds.find(id => id.toLowerCase() === channelIdLower) || programme.channelId;
    
    if (!channelPrograms[originalId]) {
      channelPrograms[originalId] = [];
    }
    channelPrograms[originalId].push(programme);
  }
  
  // Process each channel to find current and next programs
  Object.keys(channelPrograms).forEach(channelId => {
    const programs = channelPrograms[channelId].sort((a, b) => 
      a.start.getTime() - b.start.getTime()
    );
    
    const nowTime = now.getTime();
    
    for (let i = 0; i < programs.length; i++) {
      const program = programs[i];
      const startTime = program.start.getTime();
      const endTime = program.stop.getTime();
      
      // Check if this is the current program
      if (startTime <= nowTime && endTime > nowTime) {
        epgData[channelId] = {
          current: program,
          next: programs[i + 1] || null,
        };
        break;
      }
      
      // If we've passed the current time without finding current, 
      // the next program in the list is "next"
      if (startTime > nowTime && !epgData[channelId].current) {
        epgData[channelId] = {
          current: null,
          next: program,
        };
        break;
      }
    }
  });
  
  return epgData;
}

// Calculate progress percentage for a program
export function calculateProgramProgress(program: Program | null): number {
  if (!program) return 0;
  
  const now = new Date().getTime();
  const start = program.start.getTime();
  const stop = program.stop.getTime();
  const duration = stop - start;
  
  if (duration <= 0) return 0;
  
  const elapsed = now - start;
  const progress = (elapsed / duration) * 100;
  
  return Math.max(0, Math.min(100, progress));
}

// Format time for display (HH:MM)
export function formatEPGTime(date: Date | null): string {
  if (!date) return '--:--';
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

// Get time remaining in minutes
export function getTimeRemaining(program: Program | null): string {
  if (!program) return '';
  
  const now = new Date().getTime();
  const stop = program.stop.getTime();
  const remaining = Math.max(0, Math.floor((stop - now) / 60000));
  
  if (remaining < 60) {
    return `${remaining}m left`;
  }
  const hours = Math.floor(remaining / 60);
  const mins = remaining % 60;
  return `${hours}h ${mins}m left`;
}
