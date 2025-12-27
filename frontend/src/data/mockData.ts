// Mock M3U data for Quantum Stream IPTV
// Using free public HLS streams for demonstration

export const mockM3U = `#EXTM3U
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
