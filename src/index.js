import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fetchYouTubeTrends } from './collectors/youtube.js';
import { fetchGoogleTrends } from './collectors/google-trends.js';
import { fetchSpotifyTop50 } from './collectors/spotify.js';

dotenv.config();

async function runFreeze() {
  const now = new Date();
  const day = now.getDay(); 
  
  let lottery = 'None';
  if ([1, 3, 6].includes(day)) lottery = 'Powerball';
  else if ([2, 5].includes(day)) lottery = 'Mega Millions';
  
  console.log(`\n=== PROJECT CAN ENGINE STARTED ===`);
  console.log(`Draw: ${lottery} | Date: ${now.toDateString()}\n`);

  // Credentials check
  const ytKey = process.env.YOUTUBE_API_KEY;
  const spotId = process.env.SPOTIFY_CLIENT_ID;
  const spotSecret = process.env.SPOTIFY_CLIENT_SECRET;

  if (!spotId || !spotSecret) {
    console.error('WARNING: Missing Spotify credentials in .env file!');
  }

  // Run all collectors simultaneously for speed
  const [trendsData, ytData, spotifyData] = await Promise.all([
    fetchGoogleTrends(),
    fetchYouTubeTrends(ytKey),
    (spotId && spotSecret) ? fetchSpotifyTop50(spotId, spotSecret) : []
  ]);

  console.log(`\nSUCCESS: Fetched Google Trends (${trendsData.length}), YouTube (${ytData.length}), Spotify (${spotifyData.length})`);

  // Build the Freeze Record
  const freezeRecord = {
    protocol_version: lottery === 'Powerball' ? 'CAN-PB v2.2.1' : 'CAN-MM v2.2.2',
    draw_date: now.toISOString().split('T')[0],
    freeze_timestamp_et: now.toISOString(),
    ecosystem_scan: {
      google_trends: {
        status: trendsData.length > 0 ? "AVAILABLE" : "UNAVAILABLE",
        source_type: "RSS",
        endpoint_or_source: "trends.google.com/trending/rss?geo=US"
      },
      youtube: {
        status: ytData.length > 0 ? "AVAILABLE" : "UNAVAILABLE",
        source_type: "API",
        endpoint_or_source: "YouTube Data API v3",
        credential_status: "VALID"
      },
      music: {
        status: spotifyData.length > 0 ? "AVAILABLE" : "UNAVAILABLE",
        source_type: "API",
        endpoint_or_source: "Spotify Web API (Top 50 USA)",
        credential_status: (spotId && spotSecret) ? "VALID" : "MISSING"
      }
    },
    // Top 3 previews for easy reading
    preview_google_trends: trendsData.slice(0, 3).map(i => `${i.rank}. ${i.title} (${i.consumption_evidence})`),
    preview_youtube: ytData.slice(0, 3).map(i => `${i.rank}. ${i.title} (${i.consumption_evidence})`),
    preview_spotify: spotifyData.slice(0, 3).map(i => `${i.rank}. ${i.title} (${i.consumption_evidence})`)
  };

  const filepath = path.join(process.cwd(), 'data', `freeze_preview_${Date.now()}.json`);
  fs.writeFileSync(filepath, JSON.stringify(freezeRecord, null, 2));
  console.log(`\nFreeze saved to: ${filepath}`);
  console.log(`==================================\n`);
}

runFreeze();