import axios from 'axios';

export async function fetchYouTubeTrends(apiKey) {
  console.log('[Ecosystem 2] Fetching YouTube Trending...');
  try {
    const response = await axios.get('https://www.googleapis.com/youtube/v3/videos', {
      params: {
        part: 'snippet,statistics',
        chart: 'mostPopular',
        regionCode: 'US',
        maxResults: 20,
        key: apiKey
      }
    });
    
    // Map to CAN anchor schema (Section 23 schema requirement)
    return response.data.items.map((item, index) => ({
      rank: index + 1,
      title: item.snippet.title,
      source_type: 'API',
      endpoint_or_source: 'YouTube Data API v3 (chart=mostPopular)',
      consumption_evidence: `Verifiable view count: ${item.statistics.viewCount}`,
      reach_score: 5, // Direct measured consumption (Section 19)
      raw_data: item
    }));
  } catch (error) {
    console.error('YouTube API Error:', error.response?.data?.error?.message || error.message);
    return [];
  }
}