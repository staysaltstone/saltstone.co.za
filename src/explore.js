import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
const houseMap = document.querySelector('.house-map details');
houseMap.addEventListener('toggle', () => {
  const frame = houseMap.querySelector('iframe');
  if (houseMap.open && !frame.hasAttribute('src')) frame.src = frame.dataset.src;
});

const localDate = (date = new Date()) => new Date(date.getTime() + 2 * 3600000).toISOString().slice(0, 10);
const formatTime = date => date.toLocaleTimeString('en-ZA', {timeZone:'Africa/Johannesburg',hour:'2-digit',minute:'2-digit'});
const tideHeadline = document.querySelector('#tide-headline');
const tideToday = document.querySelector('#tide-today');

function tideExtremes(day, hours) {
  return hours.time.flatMap((time, index) => {
    if (!time.startsWith(day) || index === 0 || index === hours.time.length - 1) return [];
    const stamp = Date.parse(time + '+02:00');
    const beforeStamp = Date.parse(hours.time[index - 1] + '+02:00');
    const afterStamp = Date.parse(hours.time[index + 1] + '+02:00');
    if (stamp - beforeStamp !== 3600000 || afterStamp - stamp !== 3600000) return [];
    const [before, height, after] = hours.sea_level_height_msl.slice(index - 1, index + 2);
    if (![before, height, after].every(Number.isFinite)) return [];
    if (height > before && height > after) return [{ label: 'High', time: time.slice(11, 16), height }];
    if (height < before && height < after) return [{ label: 'Low', time: time.slice(11, 16), height }];
    return [];
  });
}

function showTideEstimates(day, hours) {
  const list = document.createElement('ul');
  list.className = 'tide-extremes';
  for (const { label, time, height } of tideExtremes(day, hours)) {
    const item = document.createElement('li');
    item.textContent = `Estimated ${label.toLowerCase()} · ${time} · ${height.toFixed(2)} m`;
    list.append(item);
  }
  document.querySelector('#tide-extremes').replaceChildren(list);
}

function showTodayTides(hours) {
  const estimates = tideExtremes(localDate(), hours);
  tideHeadline.textContent = estimates.length ? 'Today’s estimated high and low tides' : 'No tide times available for today';
  tideToday.textContent = estimates.length
    ? estimates.map(({label, time}) => `${label} around ${time}`).join(' · ') + ' SAST'
    : 'Check the regional tide table and ask the lifeguards about local conditions.';
}

function setupAreaMap() {
  const map = L.map('interactive-map', { scrollWheelZoom: false }).setView([-29.535,31.205], 12);
  const tileStatus = document.querySelector('#map-tiles-status');
  const tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>',
  });
  tiles.on('tileerror', () => { tileStatus.hidden = false; });
  tiles.on('loading', () => { tileStatus.hidden = true; });
  tiles.addTo(map);

  const places = [
    ['Zimbali estate area', 'Zimbali Coastal Estate Ballito', [-29.558, 31.194]],
    ['Ballito beachfront', 'Willard Beach Ballito', [-29.529, 31.223]],
    ['Salt Rock Beach', 'Salt Rock Beach KwaZulu-Natal', [-29.5066206, 31.2361777]],
  ];
  const buttons = document.querySelector('.place-buttons');
  const directions = document.querySelector('#place-directions');
  const status = document.querySelector('#map-status');
  for (const [name, query, coords] of places) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = name;
    button.setAttribute('aria-pressed', 'false');
    const marker = L.marker(coords, {
      title: name,
      icon: L.divIcon({ className: 'area-pin', iconSize: [22, 22] }),
    }).addTo(map).bindPopup(name);
    const select = () => {
      buttons.querySelectorAll('button').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
      directions.href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(query);
      directions.querySelector('#place-directions-label').textContent = 'Directions to ' + name;
      status.textContent = 'Showing the approximate area for ' + name + '.';
    };
    marker.on('click', select);
    button.addEventListener('click', () => {
      select();
      map.setView(coords, 14);
      marker.openPopup();
    });
    buttons.append(button);
  }
}

try { setupAreaMap(); }
catch { document.querySelector('#map-tiles-status').hidden = false; }

let forecast,loadedAt,loading=false;
const status=document.querySelector('#tide-status'),select=document.querySelector('#forecast-day');
function display(){if(!forecast)return;const day=select.value;showTideEstimates(day,forecast.hourly);const rows=forecast.hourly.time.map((time,i)=>({time,value:forecast.hourly.sea_level_height_msl[i]})).filter(p=>p.time.startsWith(day)&&Number.isFinite(p.value));if(!rows.length){document.querySelector('#tide-chart').textContent='No sea-level data is available for this day.';document.querySelector('#tide-table').replaceChildren();return;}const min=Math.min(...rows.map(p=>p.value)),max=Math.max(...rows.map(p=>p.value)),span=Math.max(.2,max-min);const points=rows.map(p=>`${30+Number(p.time.slice(11,13))/23*640},${150-(p.value-min)/span*120}`).join(' ');document.querySelector('#tide-chart').innerHTML=`<svg viewBox="0 0 700 190" role="img" aria-label="Hourly predicted sea-level heights for ${day}; values available in the table below"><path d="M30 155H675" stroke="#b4c1b3"/><polyline points="${points}" fill="none" stroke="#365768" stroke-width="3"/><text x="30" y="180" fill="#365768" font-size="12">00:00 SAST</text><text x="600" y="180" fill="#365768" font-size="12">23:00 SAST</text></svg>`;const details=document.createElement('details'),summary=document.createElement('summary');summary.textContent='Hourly forecast · '+day;details.append(summary);const table=document.createElement('table');table.innerHTML='<thead><tr><th scope="col">Time (SAST)</th><th scope="col">Height above mean sea level</th></tr></thead>';const tbody=document.createElement('tbody');for(const p of rows){const tr=document.createElement('tr'),time=document.createElement('td'),value=document.createElement('td');time.textContent=p.time.slice(11,16);value.textContent=p.value.toFixed(2)+' m';tr.append(time,value);tbody.append(tr);}table.append(tbody);details.append(table);document.querySelector('#tide-table').replaceChildren(details);}
async function refresh(){if(loading)return;loading=true;document.querySelector('#refresh-tides').disabled=true;status.textContent='Fetching the latest forecast…';try{const url='/api/marine-forecast';const r=await fetch(url,{signal:AbortSignal.timeout(15000),cache:'no-store'});if(!r.ok)throw Error();const data=await r.json();if(!Array.isArray(data.hourly?.time)||!Array.isArray(data.hourly?.sea_level_height_msl)||!data.hourly.sea_level_height_msl.some(Number.isFinite)||data.hourly_units?.sea_level_height_msl!=='m'||data.hourly.time.length!==data.hourly.sea_level_height_msl.length||!data.hourly.time.every(time=>/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(time)))throw Error();forecast=data;loadedAt=new Date();const previous=select.value;select.replaceChildren(...[...new Set(data.hourly.time.map(t=>t.slice(0,10)))].map(day=>{const o=document.createElement('option');o.value=day;o.textContent=new Date(day+'T12:00:00+02:00').toLocaleDateString('en-ZA',{weekday:'short',day:'numeric',month:'short',timeZone:'Africa/Johannesburg'});return o;}));if([...select.options].some(o=>o.value===previous))select.value=previous;select.disabled=false;display();showTodayTides(data.hourly);status.textContent='Live forecast fetched '+loadedAt.toLocaleString('en-ZA',{timeZone:'Africa/Johannesburg'})+' SAST. Next automatic refresh in 30 minutes.';}catch{tideHeadline.textContent=forecast?'Previous tide estimate':'Today’s tide forecast is unavailable';if(!forecast)tideToday.textContent='Check the regional tide table below before heading out.';status.textContent=forecast?'Refresh failed. Showing the forecast fetched '+loadedAt.toLocaleString('en-ZA',{timeZone:'Africa/Johannesburg'})+' SAST; it may be out of date.':'Live forecast is unavailable. Please use the regional tide forecast link below. No offline or sample values are shown.';}finally{loading=false;document.querySelector('#refresh-tides').disabled=false;}}
select.onchange=display;document.querySelector('#refresh-tides').onclick=refresh;refresh();setInterval(()=>{if(!document.hidden)refresh();},30*60*1000);document.addEventListener('visibilitychange',()=>{if(!document.hidden&&(!loadedAt||Date.now()-loadedAt.getTime()>30*60*1000))refresh();});

const weatherStatus = document.querySelector('#weather-status');
const weatherButton = document.querySelector('#refresh-weather');
const dayLabel = new Intl.DateTimeFormat('en-ZA', { timeZone: 'Africa/Johannesburg', weekday: 'short', day: 'numeric', month: 'short' });
let weatherFetchedAt;

const weatherHeadline = document.querySelector('#weather-headline');
const recommendation = document.querySelector('#weather-recommendation');
const beachTip = document.querySelector('#tide-weather-tip');

function showTodayWeather(periods, now = new Date()) {
  const today = localDate(now);
  const remaining = periods.filter(period => {
    const date = new Date(period.time);
    return Number.isFinite(date.getTime()) && localDate(date) === today
      && Number.isFinite(period.temperature) && date > now.getTime() - 3600000;
  });
  beachTip.hidden = true;
  if (!remaining.length) {
    weatherHeadline.textContent = 'No more forecast hours for today';
    recommendation.textContent = 'See tomorrow’s outlook below to plan your next outing.';
    return;
  }

  const temperatures = remaining.map(period => period.temperature);
  const low = Math.round(Math.min(...temperatures));
  const high = Math.round(Math.max(...temperatures));
  const temperature = low === high ? low + ' °C' : `${low}–${high} °C`;
  const rainy = remaining.some(period => Number.isFinite(period.rain) && period.rain >= .2);
  const windy = remaining.some(period => Number.isFinite(period.wind) && period.wind * 3.6 >= 28);
  const rainKnown = remaining.some(period => Number.isFinite(period.rain));
  const calm = remaining.find(period => {
    const hour = new Date(Date.parse(period.time) + 2 * 3600000).getUTCHours();
    return Date.parse(period.time) >= now.getTime() && period.nextHours === 1 && hour >= 8 && hour <= 16 && Number.isFinite(period.wind)
      && period.wind * 3.6 < 20 && Number.isFinite(period.rain) && period.rain === 0;
  });

  weatherHeadline.textContent = [temperature, rainy ? 'Rain expected' : rainKnown ? 'Little or no rain forecast' : '', windy ? 'Windy at times' : ''].filter(Boolean).join(' · ');
  const link = document.createElement('a');
  let message;
  if (rainy || windy) {
    message = rainy ? 'If showers roll in, try ' : 'If the coast feels exposed, try ';
    link.href = '/restaurants.html#the-market';
    link.textContent = 'lunch at The Market';
  } else {
    message = calm ? `Around ${formatTime(new Date(calm.time))} looks like a drier, lighter-wind hour for ` : 'Consider ';
    link.href = '/things-to-do.html#ballito-promenade';
    link.textContent = 'a walk on the Ballito promenade';
  }
  recommendation.replaceChildren(message, link, '.');

  if (calm) {
    beachTip.hidden = false;
    beachTip.textContent = `Around ${formatTime(new Date(calm.time))} SAST looks drier and less windy for a beach visit. Check the flags and ask the lifeguard before swimming.`;
  }
}

function showWeather(periods) {
  const days = new Map();
  for (const period of periods) {
    const date = new Date(period.time);
    if (!Number.isFinite(date.getTime()) || !Number.isFinite(period.temperature)) continue;
    const key = localDate(date);
    if (!days.has(key)) days.set(key, { date, temperatures: [], wind: [], rain: [] });
    const day = days.get(key);
    day.temperatures.push(period.temperature);
    if (Number.isFinite(period.wind)) day.wind.push(period.wind);
    if (Number.isFinite(period.rain)) day.rain.push(period.rain);
  }
  if (!days.size) throw new Error('Forecast is empty');

  const cards = [...days.values()].slice(0, 7).map(day => {
    const card = document.createElement('article');
    const title = document.createElement('h3');
    title.textContent = dayLabel.format(day.date);
    const temperature = document.createElement('p');
    temperature.textContent = `${Math.round(Math.min(...day.temperatures))}–${Math.round(Math.max(...day.temperatures))} °C`;
    const wind = document.createElement('p');
    wind.textContent = day.wind.length ? `Wind up to ${Math.round(Math.max(...day.wind) * 3.6)} km/h` : 'Wind data unavailable';
    const rain = document.createElement('p');
    rain.textContent = day.rain.some(amount => amount > 0) ? 'Rain forecast' : day.rain.length ? 'No rain forecast' : 'Rain data unavailable';
    card.append(title, temperature, wind, rain);
    return card;
  });
  document.querySelector('#weather-days').replaceChildren(...cards);
}

async function refreshWeather() {
  if (weatherButton.disabled) return;
  weatherButton.disabled = true;
  weatherStatus.textContent = 'Fetching weather forecast…';
  try {
    const response = await fetch('/api/weather-forecast', { signal: AbortSignal.timeout(15000) });
    if (!response.ok) throw new Error('Forecast request failed');
    const { periods } = await response.json();
    showWeather(periods);
    showTodayWeather(periods);
    weatherFetchedAt = new Date();
    weatherStatus.textContent = 'Updated ' + weatherFetchedAt.toLocaleString('en-ZA', { timeZone: 'Africa/Johannesburg' }) + ' SAST.';
  } catch {
    beachTip.hidden = true;
    if (!weatherFetchedAt) {
      weatherHeadline.textContent = 'Live weather is unavailable';
      recommendation.textContent = 'Check the Ballito forecast on Yr before choosing an outdoor activity.';
    } else {
      weatherHeadline.textContent = 'Previous weather forecast';
      recommendation.textContent = 'Check the latest forecast on Yr before making outdoor plans.';
    }
    weatherStatus.textContent = weatherFetchedAt
      ? 'Weather refresh failed. Showing the forecast fetched ' + weatherFetchedAt.toLocaleString('en-ZA', { timeZone: 'Africa/Johannesburg' }) + ' SAST.'
      : 'The weather forecast is unavailable here. Open Yr below for the Ballito forecast.';
  } finally {
    weatherButton.disabled = false;
  }
}

weatherButton.addEventListener('click', refreshWeather);
refreshWeather();
setInterval(() => { if (!document.hidden) refreshWeather(); }, 30 * 60 * 1000);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && (!weatherFetchedAt || Date.now() - weatherFetchedAt.getTime() >= 30 * 60 * 1000)) refreshWeather();
});
