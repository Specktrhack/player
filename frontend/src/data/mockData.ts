// Mock M3U data for Quantum Stream IPTV
// Enhanced with EPG URL in header

export const mockM3U = `#EXTM3U url-tvg="https://example.com/epg.xml"
#EXTINF:-1 tvg-id="bigbunny" tvg-name="Big Buck Bunny" tvg-logo="https://peach.blender.org/wp-content/uploads/bbb-splash.png" group-title="Demo",Big Buck Bunny (Demo)
https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8
#EXTINF:-1 tvg-id="sintel" tvg-name="Sintel Trailer" tvg-logo="" group-title="Demo",Sintel Trailer (Demo)
https://bitdash-a.akamaihd.net/content/sintel/hls/playlist.m3u8
#EXTINF:-1 tvg-id="espn1" tvg-name="ESPN Sports" tvg-logo="https://example.com/espn.png" group-title="Sports",ESPN Sports HD
http://stream.example.com/espn.m3u8
#EXTINF:-1 tvg-id="skysports" tvg-name="Sky Sports" tvg-logo="https://example.com/sky.png" group-title="Sports",Sky Sports Live
http://stream.example.com/sky.m3u8
#EXTINF:-1 tvg-id="fox" tvg-name="Fox Sports" tvg-logo="https://example.com/fox.png" group-title="Sports",Fox Sports 1
http://stream.example.com/fox.m3u8
#EXTINF:-1 tvg-id="cnn" tvg-name="CNN News" tvg-logo="https://example.com/cnn.png" group-title="News",CNN International
http://stream.example.com/cnn.m3u8
#EXTINF:-1 tvg-id="bbc" tvg-name="BBC World" tvg-logo="https://example.com/bbc.png" group-title="News",BBC World News
http://stream.example.com/bbc.m3u8
#EXTINF:-1 tvg-id="aljazeera" tvg-name="Al Jazeera" tvg-logo="https://example.com/aljazeera.png" group-title="News",Al Jazeera English
http://stream.example.com/aljazeera.m3u8
#EXTINF:-1 tvg-id="movie1" tvg-name="Inception" tvg-logo="https://example.com/inception.png" group-title="Movies",Inception (2010)
http://stream.example.com/inception.m3u8
#EXTINF:-1 tvg-id="movie2" tvg-name="The Matrix" tvg-logo="https://example.com/matrix.png" group-title="Movies",The Matrix (1999)
http://stream.example.com/matrix.m3u8
#EXTINF:-1 tvg-id="movie3" tvg-name="Interstellar" tvg-logo="https://example.com/interstellar.png" group-title="Movies",Interstellar (2014)
http://stream.example.com/interstellar.m3u8
#EXTINF:-1 tvg-id="series1" tvg-name="Breaking Bad S01E01" tvg-logo="https://example.com/bb.png" group-title="Series",Breaking Bad - Pilot
http://stream.example.com/bb-s01e01.m3u8
#EXTINF:-1 tvg-id="series2" tvg-name="Game of Thrones S01E01" tvg-logo="https://example.com/got.png" group-title="Series",Game of Thrones - Winter is Coming
http://stream.example.com/got-s01e01.m3u8
#EXTINF:-1 tvg-id="discovery" tvg-name="Discovery Channel" tvg-logo="https://example.com/discovery.png" group-title="Documentary",Discovery Channel HD
http://stream.example.com/discovery.m3u8
#EXTINF:-1 tvg-id="natgeo" tvg-name="National Geographic" tvg-logo="https://example.com/natgeo.png" group-title="Documentary",National Geographic Wild
http://stream.example.com/natgeo.m3u8
#EXTINF:-1 tvg-id="hbo" tvg-name="HBO Max" tvg-logo="https://example.com/hbo.png" group-title="Entertainment",HBO Max Live
http://stream.example.com/hbo.m3u8
#EXTINF:-1 tvg-id="netflix" tvg-name="Netflix Originals" tvg-logo="https://example.com/netflix.png" group-title="Entertainment",Netflix Originals Channel
http://stream.example.com/netflix.m3u8`;

// Generate mock EPG data dynamically based on current time
export function generateMockEPG() {
  const now = new Date();
  const programs: { [key: string]: { current: any; next: any } } = {};
  
  const channelPrograms: { [key: string]: { title: string; desc: string }[] } = {
    'bigbunny': [
      { title: 'Big Buck Bunny', desc: 'A short computer-animated comedy film featuring a giant rabbit.' },
      { title: 'Behind the Scenes', desc: 'Making of Big Buck Bunny documentary.' },
    ],
    'sintel': [
      { title: 'Sintel Movie', desc: 'A girl named Sintel searches for her lost dragon friend.' },
      { title: 'Animation Showcase', desc: 'Best of Blender open movies.' },
    ],
    'espn1': [
      { title: 'SportsCenter Live', desc: 'Your home for all the latest sports news and highlights.' },
      { title: 'NBA Tonight', desc: 'Pre-game analysis and predictions for tonight\'s basketball matchups.' },
    ],
    'skysports': [
      { title: 'Premier League Review', desc: 'Highlights and analysis from the Premier League.' },
      { title: 'Transfer Talk', desc: 'Latest transfer news and rumors.' },
    ],
    'fox': [
      { title: 'FOX NFL Sunday', desc: 'Pre-game show for NFL Sunday action.' },
      { title: 'College Football', desc: 'Live coverage of college football.' },
    ],
    'cnn': [
      { title: 'CNN Tonight', desc: 'Breaking news and in-depth analysis of today\'s top stories.' },
      { title: 'Anderson Cooper 360', desc: 'News and analysis with Anderson Cooper.' },
    ],
    'bbc': [
      { title: 'BBC World News', desc: 'International news coverage from around the globe.' },
      { title: 'HARDtalk', desc: 'In-depth interviews with influential figures.' },
    ],
    'aljazeera': [
      { title: 'Newshour', desc: 'Global news coverage from Al Jazeera.' },
      { title: 'Inside Story', desc: 'Analysis of major world events.' },
    ],
    'discovery': [
      { title: 'Planet Earth III', desc: 'Stunning wildlife documentary series.' },
      { title: 'Deadliest Catch', desc: 'Crab fishing in the Bering Sea.' },
    ],
    'natgeo': [
      { title: 'Wild Africa', desc: 'Explore the wildlife of the African savanna.' },
      { title: 'Ocean Odyssey', desc: 'Journey through the world\'s oceans.' },
    ],
    'hbo': [
      { title: 'House of the Dragon', desc: 'The Targaryen civil war unfolds.' },
      { title: 'Last Week Tonight', desc: 'News satire with John Oliver.' },
    ],
    'netflix': [
      { title: 'Stranger Things Marathon', desc: 'Binge all seasons of Stranger Things.' },
      { title: 'Wednesday', desc: 'Wednesday Addams at Nevermore Academy.' },
    ],
  };
  
  Object.keys(channelPrograms).forEach(channelId => {
    const progs = channelPrograms[channelId];
    const hourStart = new Date(now);
    hourStart.setMinutes(0, 0, 0);
    
    // Current program started at the hour, lasts 1 hour
    const currentStart = new Date(hourStart);
    const currentEnd = new Date(hourStart.getTime() + 60 * 60 * 1000);
    
    // Next program starts after current
    const nextStart = new Date(currentEnd);
    const nextEnd = new Date(nextStart.getTime() + 60 * 60 * 1000);
    
    programs[channelId] = {
      current: {
        channelId,
        title: progs[0].title,
        description: progs[0].desc,
        start: currentStart,
        stop: currentEnd,
      },
      next: {
        channelId,
        title: progs[1].title,
        description: progs[1].desc,
        start: nextStart,
        stop: nextEnd,
      },
    };
  });
  
  return programs;
}

export const mockEPG = {
  currentProgram: {
    title: "Live Sports Tonight",
    startTime: "20:00",
    endTime: "22:00",
    description: "Catch all the live action from around the world",
  },
  nextProgram: {
    title: "Sports Center",
    startTime: "22:00",
    endTime: "23:00",
    description: "Daily sports news and highlights",
  },
};

export const mockUserCredentials = {
  username: "quantum_user",
  expirationDate: "2025-12-31",
  maxConnections: 2,
  status: "Active",
};

// Public test streams that actually work
export const testStreams = [
  {
    name: "Big Buck Bunny",
    url: "https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8",
    description: "Open source animation demo",
  },
  {
    name: "Sintel",
    url: "https://bitdash-a.akamaihd.net/content/sintel/hls/playlist.m3u8",
    description: "Blender open movie",
  },
];
