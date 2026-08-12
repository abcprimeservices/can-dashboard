import axios from 'axios';

export async function fetchSpotifyTop50(clientId, clientSecret) {
  console.log('[Ecosystem 4] Fetching Spotify Top 50 USA...');
  try {
    // 1. Authenticate with Spotify
    const authHeader = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');
    const tokenResponse = await axios.post('https://accounts.spotify.com/api/token', 
      'grant_type=client_credentials', 
      {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'Authorization': `Basic ${authHeader}`
        }
      }
    );
    const token = tokenResponse.data.access_token;

    // 2. Fetch the Official Top 50 USA Playlist (ID: 37i9dQZEVXbLRQDuF5jeBp)
    const playlistResponse = await axios.get('https://api.spotify.com/v1/playlists/37i9dQZEVXbLRQDuF5jeBp/tracks?limit=50', {
      headers: { 'Authorization': `Bearer ${token}` }
    });

    // Map to CAN anchor schema
    return playlistResponse.data.items.map((item, index) => {
      const track = item.track;
      return {
        rank: index + 1,
        title: `${track.name} by ${track.artists[0].name}`,
        source_type: 'API',
        endpoint_or_source: 'Spotify Web API (Top 50 USA Playlist)',
        consumption_evidence: `Stream-ranked position: ${index + 1}`,
        reach_score: 4,
        raw_data: { name: track.name, artist: track.artists[0].name }
      };
    });
  } catch (error) {
    console.error('Spotify API Error:', error.response?.data?.error || error.message);
    return [];
  }
}