const WEATHER_URL = 'https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=-29.54&lon=31.21';

export default async function handler(request) {
  if (request.method !== 'GET') {
    return new Response('Method not allowed', { status: 405, headers: { Allow: 'GET' } });
  }

  try {
    const upstream = await fetch(WEATHER_URL, {
      headers: { 'User-Agent': 'Saltstone/1.0 https://saltstone.co.za' },
      signal: AbortSignal.timeout(12000),
    });
    if (!upstream.ok) throw new Error('Weather request failed');
    const data = await upstream.json();
    const series = data.properties?.timeseries;
    if (!series?.length) throw new Error('No weather data');

    const periods = series.map(({ time, data }) => ({
      time,
      temperature: data.instant?.details?.air_temperature,
      wind: data.instant?.details?.wind_speed,
      nextHours: data.next_1_hours ? 1 : data.next_6_hours ? 6 : null,
      rain: (data.next_1_hours ?? data.next_6_hours)?.details?.precipitation_amount,
    }));
    return Response.json({ periods, updatedAt: data.properties.meta?.updated_at }, {
      headers: { 'Cache-Control': 'public, max-age=600, s-maxage=1800' },
    });
  } catch {
    return Response.json({ error: 'Weather forecast is unavailable.' }, { status: 502 });
  }
}

export const config = { path: '/api/weather-forecast' };
