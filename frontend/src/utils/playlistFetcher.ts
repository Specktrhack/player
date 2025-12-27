import { parseM3U, ParsedPlaylist } from './m3uParser';
import { mockM3U } from '../data/mockData';

export interface FetchResult {
  success: boolean;
  data?: ParsedPlaylist;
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

function isValidM3U(content: string): boolean {
  // Check if content starts with #EXTM3U or contains #EXTINF tags
  const trimmed = content.trim();
  return trimmed.startsWith('#EXTM3U') || trimmed.includes('#EXTINF');
}

export function getStreamUrl(channel: { url: string }): string {
  // For HLS streams, we may need to use a proxy
  // For now, return the direct URL
  return channel.url;
}
