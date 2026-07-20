import { HourlyWeatherData } from '../types';
import { getWeatherCodeDetails } from '../utils/weatherUtils';
import { WeatherIcon } from './WeatherIcon';

interface HourlyForecastScrollProps {
  hourlyData: HourlyWeatherData;
  currentTimeString: string;
}

export function HourlyForecastScroll({ hourlyData, currentTimeString }: HourlyForecastScrollProps) {
  // Find index of current hour
  const currentHourDate = new Date(currentTimeString);
  currentHourDate.setMinutes(0, 0, 0); // truncate to hour start

  let startIndex = hourlyData.time.findIndex((t) => {
    const tDate = new Date(t);
    return tDate.getTime() >= currentHourDate.getTime();
  });

  if (startIndex === -1) {
    startIndex = 0;
  }

  // Get next 24 hours
  const next24Hours = hourlyData.time.slice(startIndex, startIndex + 24).map((timeStr, offset) => {
    const idx = startIndex + offset;
    const date = new Date(timeStr);
    const hourNum = date.getHours();
    
    // Format hour
    const ampm = hourNum >= 12 ? 'PM' : 'AM';
    const displayHour = hourNum % 12 === 0 ? 12 : hourNum % 12;
    const isNow = offset === 0;

    const temp = hourlyData.temperature_2m?.[idx] !== undefined ? Math.round(hourlyData.temperature_2m[idx]) : 0;
    const rainProb = hourlyData.precipitation_probability?.[idx] ?? 0;
    const code = hourlyData.weather_code?.[idx] ?? 0;
    const details = getWeatherCodeDetails(code);

    return {
      timeStr,
      label: isNow ? 'Now' : `${displayHour} ${ampm}`,
      temp,
      rainProb,
      details,
    };
  });

  return (
    <div className="bg-white/95 dark:bg-slate-900/95 border border-slate-100 dark:border-slate-800/80 p-5 md:p-6 rounded-3xl shadow-sm" id="hourly-forecast-box">
      <div className="mb-5 flex justify-between items-center">
        <div>
          <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 font-sans tracking-tight">
            Hourly Forecast
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Temperature and condition predictions for the next 24 hours
          </p>
        </div>
        <div className="text-[10px] text-slate-400 font-semibold flex items-center gap-1 uppercase tracking-wider">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
          <span>Live timeline</span>
        </div>
      </div>

      {/* Horizontal Scroll Layout */}
      <div 
        className="flex gap-3 overflow-x-auto pb-4 scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-slate-800 scrollbar-track-transparent select-none"
        id="hourly-scroll-container"
      >
        {next24Hours.map((hour, idx) => (
          <div
            key={hour.timeStr}
            className={`flex flex-col items-center justify-between min-w-[76px] p-3.5 rounded-2xl border transition-all ${
              idx === 0
                ? 'bg-blue-50/50 dark:bg-blue-950/20 border-blue-100/80 dark:border-blue-900/40 shadow-sm'
                : 'bg-slate-50/30 dark:bg-slate-800/10 border-slate-100 dark:border-slate-800/50 hover:border-slate-200 dark:hover:border-slate-700/60'
            }`}
            id={`hourly-item-${idx}`}
          >
            <span className={`text-[11px] font-semibold ${idx === 0 ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400 dark:text-slate-500'}`}>
              {hour.label}
            </span>

            <div className={`my-3 p-2.5 rounded-xl bg-gradient-to-br ${hour.details.bgGradient} text-white shadow-sm`}>
              <WeatherIcon name={hour.details.iconName} size={18} />
            </div>

            <div className="space-y-0.5 text-center">
              <span className="text-sm font-bold text-slate-800 dark:text-slate-200 font-mono">
                {hour.temp}°
              </span>
              
              {hour.rainProb > 0 ? (
                <p className="text-[10px] font-semibold text-sky-500 flex items-center justify-center gap-0.5">
                  <span className="text-[8px] font-sans">💧</span>
                  {hour.rainProb}%
                </p>
              ) : (
                <p className="text-[10px] font-medium text-slate-400 dark:text-slate-600">
                  -
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
