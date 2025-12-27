import { parseM3U, ParsedPlaylist, getAllChannelIds } from './m3uParser';
import { parseXMLTV, EPGData } from './epgParser';
import { mockM3U } from '../data/mockData';

export interface FetchResult {
  success: boolean;
  data?: ParsedPlaylist;
  error?: string;
}

export interface EPGFetchResult {
  success: boolean;
  data?: EPGData;
  error?: string;
}

// CORS proxy options for web
const CORS_PROXIES = [
  'https://corsproxy.io/?',
  'https://api.allorigins.win/raw?url=',
];

export async function fetchPlaylist(url: string): Promise<FetchResult> {
  // If no URL provided, use mock data
  if (!url || url.trim() === '') {
    console.log('No URL provided, using mock data');
    const parsedData = parseM3U(mockM3U);
    return { success: true, data: parsedData };
  }

  // Validate URL format
  try {
    new URL(url);
  } catch {
    return { success: false, error: 'Invalid URL format' };
  }

  // Try direct fetch first
  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Accept': 'text/plain, application/x-mpegurl, */*',
      },
    });

    if (response.ok) {
      const content = await response.text();
      if (isValidM3U(content)) {
        const parsedData = parseM3U(content);
        return { success: true, data: parsedData };
      } else {
        return { success: false, error: 'Invalid M3U format' };
      }
    }
  } catch (directError) {
    console.log('Direct fetch failed, trying CORS proxies...', directError);
  }

  // Try with CORS proxies
  for (const proxy of CORS_PROXIES) {
    try {
      const proxyUrl = proxy + encodeURIComponent(url);
      const response = await fetch(proxyUrl, {
        method: 'GET',
        headers: {
          'Accept': 'text/plain, application/x-mpegurl, */*',
        },
      });

      if (response.ok) {
        const content = await response.text();
        if (isValidM3U(content)) {
          const parsedData = parseM3U(content);
          return { success: true, data: parsedData };
        }
      }
    } catch (proxyError) {
      console.log(`Proxy ${proxy} failed:`, proxyError);
      continue;
    }
  }

  return {
    success: false,
    error: 'Failed to fetch playlist. Check the URL or try again later.',
  };
}

export async function fetchXtreamPlaylist(
  serverUrl: string,
  username: string,
  password: string
): Promise<FetchResult> {
  // If no credentials provided, use mock data
  if (!serverUrl || !username || !password) {
    console.log('No Xtream credentials provided, using mock data');
    const parsedData = parseM3U(mockM3U);
    return { success: true, data: parsedData };
  }

  // Clean server URL
  let cleanUrl = serverUrl.trim();
  if (!cleanUrl.startsWith('http')) {
    cleanUrl = 'http://' + cleanUrl;
  }
  if (cleanUrl.endsWith('/')) {
    cleanUrl = cleanUrl.slice(0, -1);
  }

  // Build Xtream API M3U URL
  const m3uUrl = `${cleanUrl}/get.php?username=${encodeURIComponent(username)}&password=${encodeURIComponent(password)}&type=m3u_plus&output=ts`;

  return fetchPlaylist(m3uUrl);
}

// Fetch EPG data from XMLTV URL
export async function fetchEPGData(
  url: string, 
  channelIds: string[]
): Promise<EPGFetchResult> {
  if (!url || url.trim() === '') {
    return { success: false, error: 'No EPG URL provided' };
  }

  console.log('Fetching EPG from:', url);
  console.log('For channels:', channelIds.length);

  // Try direct fetch first
  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Accept': 'text/xml, application/xml, */*',
      },
    });

    if (response.ok) {
      const content = await response.text();
      if (isValidXMLTV(content)) {
        const epgData = parseXMLTV(content, channelIds);
        return { success: true, data: epgData };
      }
    }
  } catch (directError) {
    console.log('Direct EPG fetch failed, trying CORS proxies...', directError);
  }

  // Try with CORS proxies
  for (const proxy of CORS_PROXIES) {
    try {
      const proxyUrl = proxy + encodeURIComponent(url);
      const response = await fetch(proxyUrl, {
        method: 'GET',
        headers: {
          'Accept': 'text/xml, application/xml, */*',
        },
      });

      if (response.ok) {
        const content = await response.text();
        if (isValidXMLTV(content)) {
          const epgData = parseXMLTV(content, channelIds);
          return { success: true, data: epgData };
        }
      }
    } catch (proxyError) {
      console.log(`EPG Proxy ${proxy} failed:`, proxyError);
      continue;
    }
  }

  return {
    success: false,
    error: 'Failed to fetch EPG data',
  };
}

function isValidM3U(content: string): boolean {
  const trimmed = content.trim();
  return trimmed.startsWith('#EXTM3U') || trimmed.includes('#EXTINF');
}

function isValidXMLTV(content: string): boolean {
  const trimmed = content.trim().toLowerCase();
  return trimmed.includes('<tv') || trimmed.includes('<programme');
}

export function getStreamUrl(channel: { url: string }): string {
  return channel.url;
}
