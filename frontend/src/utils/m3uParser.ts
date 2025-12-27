// M3U Parser Engine for Quantum Stream
// Enhanced with EPG URL detection

export interface Channel {
  id: string;
  name: string;
  displayName: string;
  logo: string;
  group: string;
  url: string;
}

export interface ParsedPlaylist {
  liveTV: Channel[];
  movies: Channel[];
  series: Channel[];
  categories: string[];
  epgUrl: string | null;
}

export function parseM3U(content: string): ParsedPlaylist {
  const lines = content.split('\n');
  const channels: Channel[] = [];
  let epgUrl: string | null = null;
  
  let currentExtInf = '';
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    
    // Check for EPG URL in the header (first line usually)
    if (line.startsWith('#EXTM3U')) {
      // Look for url-tvg or x-tvg-url attribute
      const urlTvgMatch = line.match(/url-tvg="([^"]*)"/i);
      const xTvgUrlMatch = line.match(/x-tvg-url="([^"]*)"/i);
      
      if (urlTvgMatch && urlTvgMatch[1]) {
        epgUrl = urlTvgMatch[1];
      } else if (xTvgUrlMatch && xTvgUrlMatch[1]) {
        epgUrl = xTvgUrlMatch[1];
      }
      continue;
    }
    
    if (line.startsWith('#EXTINF')) {
      currentExtInf = line;
    } else if (line.startsWith('http') && currentExtInf) {
      // Parse the EXTINF line
      const channel = parseExtInfLine(currentExtInf, line);
      if (channel) {
        channels.push(channel);
      }
      currentExtInf = '';
    }
  }
  
  // Organize channels into categories
  const liveTV: Channel[] = [];
  const movies: Channel[] = [];
  const series: Channel[] = [];
  const categoriesSet = new Set<string>();
  
  channels.forEach(channel => {
    const groupLower = channel.group.toLowerCase();
    categoriesSet.add(channel.group);
    
    if (groupLower.includes('movie') || groupLower.includes('vod')) {
      movies.push(channel);
    } else if (groupLower.includes('series') || groupLower.includes('episode')) {
      series.push(channel);
    } else {
      liveTV.push(channel);
    }
  });
  
  return {
    liveTV,
    movies,
    series,
    categories: Array.from(categoriesSet),
    epgUrl,
  };
}

function parseExtInfLine(extInf: string, url: string): Channel | null {
  try {
    // Extract tvg-id
    const tvgIdMatch = extInf.match(/tvg-id="([^"]*)"/i);
    const tvgId = tvgIdMatch ? tvgIdMatch[1] : `channel_${Date.now()}_${Math.random()}`;
    
    // Extract tvg-name
    const tvgNameMatch = extInf.match(/tvg-name="([^"]*)"/i);
    const tvgName = tvgNameMatch ? tvgNameMatch[1] : '';
    
    // Extract tvg-logo
    const tvgLogoMatch = extInf.match(/tvg-logo="([^"]*)"/i);
    const tvgLogo = tvgLogoMatch ? tvgLogoMatch[1] : '';
    
    // Extract group-title
    const groupMatch = extInf.match(/group-title="([^"]*)"/i);
    const group = groupMatch ? groupMatch[1] : 'Uncategorized';
    
    // Extract display name (after the comma)
    const displayNameMatch = extInf.match(/,(.*)$/);
    const displayName = displayNameMatch ? displayNameMatch[1].trim() : tvgName;
    
    return {
      id: tvgId,
      name: tvgName || displayName,
      displayName,
      logo: tvgLogo,
      group,
      url,
    };
  } catch (error) {
    console.error('Error parsing EXTINF line:', error);
    return null;
  }
}

export function groupChannelsByCategory(channels: Channel[]): Record<string, Channel[]> {
  const grouped: Record<string, Channel[]> = {};
  
  channels.forEach(channel => {
    if (!grouped[channel.group]) {
      grouped[channel.group] = [];
    }
    grouped[channel.group].push(channel);
  });
  
  return grouped;
}

// Get all channel IDs for EPG matching
export function getAllChannelIds(playlist: ParsedPlaylist): string[] {
  const ids: string[] = [];
  
  [...playlist.liveTV, ...playlist.movies, ...playlist.series].forEach(channel => {
    if (channel.id && channel.id !== '') {
      ids.push(channel.id);
    }
  });
  
  return [...new Set(ids)]; // Remove duplicates
}
