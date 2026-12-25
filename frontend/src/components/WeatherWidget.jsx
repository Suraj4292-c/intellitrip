import { useEffect, useState } from 'react';
import { CloudSun, CloudRain, Cloud, Sun, Wind, Droplets, Info } from 'lucide-react';
import { weatherService } from '../services/weatherService';

function ConditionIcon({ condition, className = 'h-6 w-6' }) {
  const c = (condition || '').toLowerCase();
  if (c.includes('rain')) return <CloudRain className={`${className} text-sky-500`} />;
  if (c.includes('cloud')) return <Cloud className={`${className} text-slate-400`} />;
  if (c.includes('clear')) return <Sun className={`${className} text-amber-400`} />;
  return <CloudSun className={`${className} text-slate-400`} />;
}

export default function WeatherWidget({ lat, lng }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (lat == null || lng == null) return;
    weatherService
      .forecast(lat, lng, 5)
      .then((res) => setData(res.data.forecast))
      .catch((err) => setError(err.message));
  }, [lat, lng]);

  if (error) return null;
  if (!data) return <div className="skeleton h-32 w-full" />;

  const isDevMode = data[0]?.provider !== 'openweather';

  return (
    <div className="card p-5">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="flex items-center gap-2 font-semibold text-slate-900">
          <CloudSun className="h-4 w-4 text-brand-600" /> 5-Day Forecast
        </h3>
        {isDevMode && (
          <span className="badge-dev">
            <Info className="h-3 w-3" /> Development Mode
          </span>
        )}
      </div>
      <div className="grid grid-cols-5 gap-2">
        {data.map((day) => (
          <div key={day.date} className="flex flex-col items-center rounded-xl bg-slate-50 p-2.5 text-center">
            <p className="mb-1 text-[10px] font-medium text-slate-400">{new Date(day.date).toLocaleDateString('en-IN', { weekday: 'short' })}</p>
            <ConditionIcon condition={day.condition} />
            <p className="mt-1 text-sm font-semibold text-slate-800">{day.temperatureC}°C</p>
            <p className="flex items-center gap-0.5 text-[10px] text-slate-400"><Droplets className="h-2.5 w-2.5" />{day.humidity}%</p>
          </div>
        ))}
      </div>
    </div>
  );
}
