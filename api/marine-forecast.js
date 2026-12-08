import forecast from '../netlify/functions/marine-forecast.mjs';
import { sendForecast } from '../src/vercel-response.js';

export default (request, response) => sendForecast(forecast, request, response);
