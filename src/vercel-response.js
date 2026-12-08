export async function sendForecast(handler, request, response) {
  const forecast = await handler({ method: request.method });
  for (const [name, value] of forecast.headers) response.setHeader(name, value);
  response.status(forecast.status).send(await forecast.text());
}
