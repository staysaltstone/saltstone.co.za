export default async function handler(request) {
  if (request.method !== 'GET') return new Response('Method not allowed', { status: 405, headers: { Allow: 'GET' } });
  const key = process.env.OPEN_METEO_API_KEY;
  if (!key) return Response.json({ error: 'Marine forecast service is not configured.' }, { status: 503 });
  const url = new URL('https://customer-marine-api.open-meteo.com/v1/marine');
  for (const [name,value] of Object.entries({ latitude:'-29.54',longitude:'31.24',hourly:'sea_level_height_msl',forecast_days:'7',timezone:'Africa/Johannesburg',apikey:key })) url.searchParams.set(name,value);
  try {
    const result = await fetch(url,{signal:AbortSignal.timeout(12000)});
    if (!result.ok) return Response.json({error:'Forecast provider is unavailable.'},{status:502});
    const data=await result.json();
    if (!Array.isArray(data.hourly?.sea_level_height_msl)) return Response.json({error:'Forecast data is unavailable.'},{status:502});
    return Response.json(data,{headers:{'Cache-Control':'public, max-age=600, s-maxage=1800'}});
  } catch { return Response.json({error:'Forecast provider is unavailable.'},{status:502}); }
}
export const config = { path: '/api/marine-forecast' };
