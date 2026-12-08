const query = {
  latitude: '-29.54',
  longitude: '31.24',
  hourly: 'sea_level_height_msl',
  forecast_days: '7',
  timezone: 'Africa/Johannesburg',
};

export async function getMarineForecast(request, { allowFreeTestApi = false } = {}) {
  if (request.method !== 'GET') {
    return new Response('Method not allowed', { status: 405, headers: { Allow: 'GET' } });
  }

  const key = process.env.OPEN_METEO_API_KEY;
  if (!key && !allowFreeTestApi) {
    return Response.json({ error: 'Marine forecast service is not configured.' }, { status: 503 });
  }

  const origin = key ? 'https://customer-marine-api.open-meteo.com' : 'https://marine-api.open-meteo.com';
  const url = new URL('/v1/marine', origin);
  url.search = new URLSearchParams(query).toString();
  if (key) url.searchParams.set('apikey', key);

  try {
    const result = await fetch(url, { signal: AbortSignal.timeout(12000) });
    if (!result.ok) throw new Error('Upstream forecast request failed');
    const data = await result.json();
    if (!data.hourly?.sea_level_height_msl?.some(Number.isFinite)) {
      return Response.json({ error: 'Forecast data is unavailable.' }, { status: 502 });
    }
    return Response.json(data, {
      headers: { 'Cache-Control': 'public, max-age=600, s-maxage=1800' },
    });
  } catch {
    return Response.json({ error: 'Forecast provider is unavailable.' }, { status: 502 });
  }
}

export default function handler(request) {
  // Saltstone uses main as its development deployment, even when Vercel labels it Production.
  const isMainTestDeployment = process.env.VERCEL_GIT_COMMIT_REF === 'main';
  const allowFreeTestApi = isMainTestDeployment
    || ['preview', 'development'].includes(process.env.VERCEL_ENV)
    || ['deploy-preview', 'dev'].includes(process.env.CONTEXT);
  return getMarineForecast(request, { allowFreeTestApi });
}

export const config = { path: '/api/marine-forecast' };
