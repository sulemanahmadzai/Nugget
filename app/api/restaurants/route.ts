import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

const supabase = createClient(supabaseUrl, supabaseKey);

function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371e3;
  const φ1 = lat1 * Math.PI / 180;
  const φ2 = lat2 * Math.PI / 180;
  const Δφ = (lat2 - lat1) * Math.PI / 180;
  const Δλ = (lon2 - lon1) * Math.PI / 180;

  const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
            Math.cos(φ1) * Math.cos(φ2) *
            Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get('type');
  const query = searchParams.get('q');

  try {
    if (type === 'featured') {
      const { data, error } = await supabase
        .from('restaurants')
        .select('id, name, cuisine, likes_count, address, image_url')
        .eq('visible', true)
        .eq('high_chairs', true)
        .order('likes_count', { ascending: false })
        .limit(5);

      if (error) throw error;

      return NextResponse.json({ data, error: null });
    }

    if (type === 'london') {
      const excludeIds = searchParams.get('exclude')?.split(',') || [];

      let supabaseQuery = supabase
        .from('restaurants')
        .select('id, name, cuisine, likes_count, address, image_url')
        .eq('visible', true)
        .ilike('address', '%London%');

      if (excludeIds.length > 0) {
        supabaseQuery = supabaseQuery.not('id', 'in', `(${excludeIds.join(',')})`);
      }

      const { data, error } = await supabaseQuery
        .order('likes_count', { ascending: false })
        .limit(5);

      if (error) throw error;

      return NextResponse.json({ data, error: null });
    }

    if (type === 'search') {
      const searchTerm = `%${query?.toLowerCase() || ''}%`;

      const cityCheckResult = await supabase
        .from('restaurants')
        .select('city')
        .eq('visible', true)
        .not('city', 'is', null)
        .neq('city', '')
        .ilike('city', searchTerm)
        .limit(1);

      const isExactCityMatch = cityCheckResult.data && cityCheckResult.data.length > 0;
      let cityCoordinates = null;
      let matchedCity = null;

      if (isExactCityMatch && query) {
        matchedCity = cityCheckResult.data[0].city;

        try {
          const mapboxToken = process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN;
          if (mapboxToken) {
            const geocodeUrl = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(query)}.json?access_token=${mapboxToken}&limit=1&types=place`;
            const geocodeResponse = await fetch(geocodeUrl);

            if (geocodeResponse.ok) {
              const geocodeData = await geocodeResponse.json();
              if (geocodeData.features && geocodeData.features.length > 0) {
                cityCoordinates = geocodeData.features[0].center;
              }
            }
          }
        } catch (geocodeError) {
          console.error('Geocoding error:', geocodeError);
        }
      }

      let supabaseQuery = supabase
        .from('restaurants')
        .select('*')
        .eq('visible', true);

      if (isExactCityMatch && cityCoordinates) {
        const [lng, lat] = cityCoordinates;
        const radiusMiles = 20;
        const radiusMeters = radiusMiles * 1609.34;

        const { data: allData, error: allError } = await supabaseQuery;

        if (allError) throw allError;

        const filteredData = (allData || []).filter((restaurant: any) => {
          if (!restaurant.latitude || !restaurant.longitude) return false;

          const distance = calculateDistance(
            lat,
            lng,
            restaurant.latitude,
            restaurant.longitude
          );

          return distance <= radiusMeters;
        });

        filteredData.sort((a: any, b: any) => (b.rating || 0) - (a.rating || 0));

        return NextResponse.json({
          data: filteredData,
          error: null,
          city: matchedCity,
          cityCoordinates
        });
      } else if (isExactCityMatch) {
        const cityName = cityCheckResult.data[0].city;
        supabaseQuery = supabaseQuery.ilike('city', cityName);
      } else {
        supabaseQuery = supabaseQuery.or(`name.ilike.${searchTerm},cuisine.ilike.${searchTerm},address.ilike.${searchTerm},city.ilike.${searchTerm}`);
      }

      const { data, error } = await supabaseQuery.order('rating', { ascending: false });

      if (error) throw error;

      return NextResponse.json({ data, error: null, city: matchedCity, cityCoordinates });
    }

    if (type === 'all') {
      const { data, error } = await supabase
        .from('restaurants')
        .select('*')
        .eq('visible', true)
        .order('rating', { ascending: false });

      if (error) throw error;

      return NextResponse.json({ data, error: null });
    }

    if (type === 'suggestions') {
      const searchTerm = `%${query?.toLowerCase() || ''}%`;

      const [restaurantsResult, citiesResult] = await Promise.all([
        supabase
          .from('restaurants')
          .select('id, name, cuisine, address, city')
          .eq('visible', true)
          .or(`name.ilike.${searchTerm},cuisine.ilike.${searchTerm},address.ilike.${searchTerm}`)
          .order('rating', { ascending: false })
          .limit(5),
        supabase
          .from('restaurants')
          .select('city')
          .eq('visible', true)
          .not('city', 'is', null)
          .neq('city', '')
          .ilike('city', searchTerm)
          .limit(5)
      ]);

      if (restaurantsResult.error) throw restaurantsResult.error;
      if (citiesResult.error) throw citiesResult.error;

      const uniqueCities = Array.from(new Set(
        (citiesResult.data || [])
          .map(r => r.city)
          .filter(Boolean)
          .map(city => city!.charAt(0).toUpperCase() + city!.slice(1).toLowerCase())
      ));

      const citySuggestions = uniqueCities.map(city => ({
        id: city,
        name: city,
        cuisine: '',
        address: '',
        type: 'city' as const
      }));

      const restaurantSuggestions = (restaurantsResult.data || []).map(r => ({
        id: r.id,
        name: r.name,
        cuisine: r.cuisine,
        address: r.address,
        type: 'restaurant' as const
      }));

      const allSuggestions = [...citySuggestions, ...restaurantSuggestions].slice(0, 8);

      return NextResponse.json({ data: allSuggestions, error: null });
    }

    return NextResponse.json({ data: [], error: null });
  } catch (error: any) {
    console.error('API Route Error:', error);
    return NextResponse.json(
      { data: null, error: error.message },
      { status: 500 }
    );
  }
}
