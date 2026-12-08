import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
const houseMap = document.querySelector('.house-map details');
houseMap.addEventListener('toggle', () => {
  const frame = houseMap.querySelector('iframe');
  if (houseMap.open && !frame.hasAttribute('src')) frame.src = frame.dataset.src;
});

function showTideEstimates(day, hours) {
  const list = document.createElement('ul');
  list.className = 'tide-extremes';
  hours.time.forEach((time, index) => {
    if (!time.startsWith(day)) return;
    const [before, height, after] = hours.sea_level_height_msl.slice(Math.max(0, index - 1), index + 2);
    if (index === 0 || ![before, height, after].every(Number.isFinite)) return;
    const high = height > before && height > after;
    const low = height < before && height < after;
    if (!high && !low) return;
    const item = document.createElement('li');
    item.textContent = `Estimated ${high ? 'high' : 'low'} · ${time.slice(11, 16)} · ${height.toFixed(2)} m`;
    list.append(item);
  });
  const container = document.querySelector('#tide-extremes');
  container.replaceChildren();
  if (list.children.length) container.append(list);
}

const map = L.map('interactive-map').setView([-29.535,31.205],12);
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'}).addTo(map);
const places=[['Zimbali estate area','Zimbali Coastal Estate Ballito',[-29.558,31.194]],['Ballito beachfront','Willard Beach Ballito',[-29.529,31.223]],['Flag Animal Farm','Flag Animal Farm Sheffield Beach South Africa'],['Mozambik Ballito','Mozambik Ballito South Africa'],['Hops Ballito','Hops Ballito South Africa']];
let marker,searching=false,lastRequest=0;
function pin(name,coords){if(marker)marker.remove();marker=L.circleMarker(coords,{radius:10,color:'#234b43',fillColor:'#d7b397',fillOpacity:1,weight:3}).addTo(map);const popup=document.createElement('span');popup.textContent=name;marker.bindPopup(popup).openPopup();map.setView(coords,14);}
for(const [name,query,coords] of places){const b=document.createElement('button');b.type='button';b.textContent=name;b.onclick=async()=>{if(searching)return;document.querySelector('#place-directions').href='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(query);const status=document.querySelector('#map-status');if(coords){pin(name+' (area marker)',coords);status.textContent='Showing the approximate area. Use the listing for exact directions.';return;}if(Date.now()-lastRequest<1500){status.textContent='Please wait a moment before searching again.';return;}searching=true;lastRequest=Date.now();status.textContent='Finding '+name+'…';try{const r=await fetch('https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=za&q='+encodeURIComponent(query),{signal:AbortSignal.timeout(10000)});if(!r.ok)throw Error();const data=await r.json();if(!data[0])throw Error();const lat=Number(data[0].lat),lon=Number(data[0].lon);if(!Number.isFinite(lat)||!Number.isFinite(lon))throw Error();pin(name,[lat,lon]);status.textContent=data[0].display_name;}catch{status.textContent='The map search is unavailable. Use “Open location & contact listing” for this place.';}finally{searching=false;}};document.querySelector('.place-buttons').append(b);}
let forecast,loadedAt,loading=false;
const status=document.querySelector('#tide-status'),select=document.querySelector('#forecast-day');
function display(){if(!forecast)return;const day=select.value;showTideEstimates(day,forecast.hourly);const rows=forecast.hourly.time.map((time,i)=>({time,value:forecast.hourly.sea_level_height_msl[i]})).filter(p=>p.time.startsWith(day)&&Number.isFinite(p.value));if(!rows.length){document.querySelector('#tide-chart').textContent='No sea-level data is available for this day.';document.querySelector('#tide-table').replaceChildren();return;}const min=Math.min(...rows.map(p=>p.value)),max=Math.max(...rows.map(p=>p.value)),span=Math.max(.2,max-min);const points=rows.map(p=>`${30+Number(p.time.slice(11,13))/23*640},${150-(p.value-min)/span*120}`).join(' ');document.querySelector('#tide-chart').innerHTML=`<svg viewBox="0 0 700 190" role="img" aria-label="Hourly predicted sea-level heights for ${day}; values available in the table below"><path d="M30 155H675" stroke="#b4c1b3"/><polyline points="${points}" fill="none" stroke="#234b43" stroke-width="3"/><text x="30" y="180" fill="#234b43" font-size="12">00:00 SAST</text><text x="600" y="180" fill="#234b43" font-size="12">23:00 SAST</text></svg>`;const details=document.createElement('details'),summary=document.createElement('summary');summary.textContent='Hourly forecast · '+day;details.append(summary);const table=document.createElement('table');table.innerHTML='<thead><tr><th scope="col">Time (SAST)</th><th scope="col">Height above mean sea level</th></tr></thead>';const tbody=document.createElement('tbody');for(const p of rows){const tr=document.createElement('tr'),time=document.createElement('td'),value=document.createElement('td');time.textContent=p.time.slice(11,16);value.textContent=p.value.toFixed(2)+' m';tr.append(time,value);tbody.append(tr);}table.append(tbody);details.append(table);document.querySelector('#tide-table').replaceChildren(details);}
async function refresh(){if(loading)return;loading=true;document.querySelector('#refresh-tides').disabled=true;status.textContent='Fetching the latest forecast…';try{const url='/api/marine-forecast';const r=await fetch(url,{signal:AbortSignal.timeout(15000),cache:'no-store'});if(!r.ok)throw Error();const data=await r.json();if(!Array.isArray(data.hourly?.time)||!Array.isArray(data.hourly?.sea_level_height_msl)||!data.hourly.sea_level_height_msl.some(Number.isFinite)||data.hourly_units?.sea_level_height_msl!=='m'||data.hourly.time.length!==data.hourly.sea_level_height_msl.length||!data.hourly.time.every(time=>/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(time)))throw Error();forecast=data;loadedAt=new Date();const previous=select.value;select.replaceChildren(...[...new Set(data.hourly.time.map(t=>t.slice(0,10)))].map(day=>{const o=document.createElement('option');o.value=day;o.textContent=new Date(day+'T12:00:00+02:00').toLocaleDateString('en-ZA',{weekday:'short',day:'numeric',month:'short',timeZone:'Africa/Johannesburg'});return o;}));if([...select.options].some(o=>o.value===previous))select.value=previous;select.disabled=false;display();status.textContent='Live forecast fetched '+loadedAt.toLocaleString('en-ZA',{timeZone:'Africa/Johannesburg'})+' SAST. Next automatic refresh in 30 minutes.';}catch{status.textContent=forecast?'Refresh failed. Showing the forecast fetched '+loadedAt.toLocaleString('en-ZA',{timeZone:'Africa/Johannesburg'})+' SAST; it may be out of date.':'Live forecast is unavailable. Please use the regional tide forecast link below. No offline or sample values are shown.';}finally{loading=false;document.querySelector('#refresh-tides').disabled=false;}}
select.onchange=display;document.querySelector('#refresh-tides').onclick=refresh;refresh();setInterval(()=>{if(!document.hidden)refresh();},30*60*1000);document.addEventListener('visibilitychange',()=>{if(!document.hidden&&(!loadedAt||Date.now()-loadedAt.getTime()>30*60*1000))refresh();});

const weatherStatus = document.querySelector('#weather-status');
const weatherButton = document.querySelector('#refresh-weather');
const dayKey = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Johannesburg', year: 'numeric', month: '2-digit', day: '2-digit' });
const dayLabel = new Intl.DateTimeFormat('en-ZA', { timeZone: 'Africa/Johannesburg', weekday: 'short', day: 'numeric', month: 'short' });
let weatherFetchedAt;

function showWeather(periods) {
  const days = new Map();
  for (const period of periods) {
    const date = new Date(period.time);
    if (!Number.isFinite(date.getTime()) || !Number.isFinite(period.temperature)) continue;
    const key = dayKey.format(date);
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
    weatherFetchedAt = new Date();
    weatherStatus.textContent = 'Updated ' + weatherFetchedAt.toLocaleString('en-ZA', { timeZone: 'Africa/Johannesburg' }) + ' SAST.';
  } catch {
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
