export interface GeocodeResult {
  id: string;
  place_name: string;
  center: [number, number];
  place_type: string[];
  text: string;
  context?: Array<{
    id: string;
    text: string;
  }>;
}

export async function geocodeSearch(query: string): Promise<GeocodeResult[]> {
  const token = process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN;

  if (!token || token.includes('example')) {
    const error = new Error('Mapbox token not configured');
    console.error('[Mapbox Geocoding] Token error:', error);
    throw error;
  }

  const encodedQuery = encodeURIComponent(query);
  const url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodedQuery}.json?access_token=${token}&limit=10`;

  try {
    console.log('[Mapbox Geocoding] Fetching results for:', query);
    const response = await fetch(url);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const errorMessage = `Mapbox API error (${response.status}): ${errorData.message || response.statusText}`;
      console.error('[Mapbox Geocoding]', errorMessage, errorData);
      throw new Error(errorMessage);
    }

    const data = await response.json();
    console.log('[Mapbox Geocoding] Results found:', data.features?.length || 0);
    return data.features || [];
  } catch (error) {
    console.error('[Mapbox Geocoding] Error:', error);
    if (error instanceof TypeError && error.message.includes('fetch')) {
      throw new Error('Network error: Unable to connect to Mapbox API. Please check your internet connection.');
    }
    throw error;
  }
}

export function formatPlaceName(result: GeocodeResult): string {
  return result.place_name;
}

export function getPlaceType(result: GeocodeResult): string {
  const typeMap: Record<string, string> = {
    'country': 'Country',
    'region': 'Region',
    'postcode': 'Postal Code',
    'district': 'District',
    'place': 'City',
    'locality': 'Locality',
    'neighborhood': 'Neighborhood',
    'address': 'Address',
    'poi': 'Point of Interest',
  };

  const type = result.place_type[0];
  return typeMap[type] || 'Location';
}
