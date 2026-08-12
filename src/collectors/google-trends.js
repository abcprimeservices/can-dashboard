import Parser from 'rss-parser';

export async function fetchGoogleTrends() {
  console.log('[Ecosystem 1] Fetching Google Trends RSS...');
  try {
    const parser = new Parser({ customFields: { item: ['ht:approx_traffic'] } });
    const feed = await parser.parseURL('https://trends.google.com/trending/rss?geo=US');

    // Map to CAN anchor schema (Reach Score 4 for ranked proxy per Section 19)
    return feed.items.map((item, index) => ({
      rank: index + 1,
      title: item.title,
      source_type: 'RSS',
      endpoint_or_source: 'trends.google.com/trending/rss?geo=US',
      consumption_evidence: `Approximate search volume: ${item['ht:approx_traffic'] || 'Unknown'}`,
      reach_score: 4, 
      raw_data: { title: item.title, traffic: item['ht:approx_traffic'] }
    }));
  } catch (error) {
    console.error('Google Trends Error:', error.message);
    return [];
  }
}