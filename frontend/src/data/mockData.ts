// Mock M3U data for Quantum Stream IPTV
export const mockM3U = `#EXTM3U
#EXTINF:-1 tvg-id="espn1" tvg-name="ESPN Sports" tvg-logo="https://example.com/espn.png" group-title="Sports",ESPN Sports HD
http://stream.example.com/espn
#EXTINF:-1 tvg-id="skysports" tvg-name="Sky Sports" tvg-logo="https://example.com/sky.png" group-title="Sports",Sky Sports Live
http://stream.example.com/sky
#EXTINF:-1 tvg-id="cnn" tvg-name="CNN News" tvg-logo="https://example.com/cnn.png" group-title="News",CNN International
http://stream.example.com/cnn
#EXTINF:-1 tvg-id="bbc" tvg-name="BBC World" tvg-logo="https://example.com/bbc.png" group-title="News",BBC World News
http://stream.example.com/bbc
#EXTINF:-1 tvg-id="movie1" tvg-name="Inception" tvg-logo="https://example.com/inception.png" group-title="Movies",Inception (2010)
http://stream.example.com/inception
#EXTINF:-1 tvg-id="movie2" tvg-name="The Matrix" tvg-logo="https://example.com/matrix.png" group-title="Movies",The Matrix (1999)
http://stream.example.com/matrix
#EXTINF:-1 tvg-id="series1" tvg-name="Breaking Bad S01E01" tvg-logo="https://example.com/bb.png" group-title="Series",Breaking Bad - Pilot
http://stream.example.com/bb-s01e01
#EXTINF:-1 tvg-id="series2" tvg-name="Game of Thrones S01E01" tvg-logo="https://example.com/got.png" group-title="Series",Game of Thrones - Winter is Coming
http://stream.example.com/got-s01e01
#EXTINF:-1 tvg-id="fox" tvg-name="Fox Sports" tvg-logo="https://example.com/fox.png" group-title="Sports",Fox Sports 1
http://stream.example.com/fox
#EXTINF:-1 tvg-id="discovery" tvg-name="Discovery Channel" tvg-logo="https://example.com/discovery.png" group-title="Documentary",Discovery Channel HD
http://stream.example.com/discovery
#EXTINF:-1 tvg-id="natgeo" tvg-name="National Geographic" tvg-logo="https://example.com/natgeo.png" group-title="Documentary",National Geographic Wild
http://stream.example.com/natgeo
#EXTINF:-1 tvg-id="movie3" tvg-name="Interstellar" tvg-logo="https://example.com/interstellar.png" group-title="Movies",Interstellar (2014)
http://stream.example.com/interstellar
#EXTINF:-1 tvg-id="aljazeera" tvg-name="Al Jazeera" tvg-logo="https://example.com/aljazeera.png" group-title="News",Al Jazeera English
http://stream.example.com/aljazeera
#EXTINF:-1 tvg-id="hbo" tvg-name="HBO Max" tvg-logo="https://example.com/hbo.png" group-title="Entertainment",HBO Max Live
http://stream.example.com/hbo
#EXTINF:-1 tvg-id="netflix" tvg-name="Netflix Originals" tvg-logo="https://example.com/netflix.png" group-title="Entertainment",Netflix Originals Channel
http://stream.example.com/netflix`;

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
