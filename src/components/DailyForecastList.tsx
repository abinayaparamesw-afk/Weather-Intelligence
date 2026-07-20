import { DailyWeatherData } from '../types';
import { getWeatherCodeDetails } from '../utils/weatherUtils';
import { WeatherIcon } from './WeatherIcon';

interface DailyForecastListProps {
  dailyData: DailyWeatherData;
}

export function DailyForecastList({ dailyData }: DailyForecastListProps) {
  return (
    <div className="bg-white/95 dark:bg-slate-900/95 border border-slate-100 dark:border-slate-800/80 p-5 md:p-6 rounded-3xl shadow-sm" id="daily-forecast-box">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 font-sans tracking-tight">
            7-Day Extended Forecast
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            High/Low predictions, conditions, and moisture statistics
          </p>
        </div>
        <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-slate-50 dark:bg-slate-800/40 text-[11px] font-medium text-slate-500 dark:text-slate-400 font-mono">
          <WeatherIcon name="Calendar" size={13} />
          <span>Extended</span>
        </div>
      </div>

      <div className="divide-y divide-slate-100 dark:divide-slate-800/60" id="daily-forecast-list">
        {dailyData.time.map((dateStr, index) => {
          const date = new Date(dateStr);
          const isToday = index === 0;
          
          // Labels
          const dayName = isToday 
            ? 'Today' 
            : date.toLocaleDateString('en-US', { weekday: 'long' });
          const shortDate = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

          const code = dailyData.weather_code?.[index] ?? 0;
          const details = getWeatherCodeDetails(code);
          const maxTemp = dailyData.temperature_2m_max?.[index] !== undefined ? Math.round(dailyData.temperature_2m_max[index]) : 0;
          const minTemp = dailyData.temperature_2m_min?.[index] !== undefined ? Math.round(dailyData.temperature_2m_min[index]) : 0;
          const precipProb = dailyData.precipitation_probability_max?.[index] ?? 0;
          const uvIndex = dailyData.uv_index_max?.[index] ?? 0;
          const windSpeedMax = dailyData.wind_speed_10m_max?.[index] !== undefined ? Math.round(dailyData.wind_speed_10m_max[index]) : 0;

          return (
            <div 
              key={dateStr} 
              className={`flex flex-col md:flex-row md:items-center justify-between gap-4 py-4 ${
                isToday ? 'bg-slate-50/40 dark:bg-slate-800/10 px-3 -mx-3 rounded-2xl' : ''
              }`}
              id={`daily-day-${index}`}
            >
              {/* Day Name & Date */}
              <div className="flex items-center gap-3.5 min-w-[130px]">
                <div className="text-left">
                  <p className={`text-sm font-semibold font-sans ${isToday ? 'text-blue-600 dark:text-blue-400 font-bold' : 'text-slate-700 dark:text-slate-200'}`}>
                    {dayName}
                  </p>
                  <p className="text-[11px] text-slate-400 dark:text-slate-500 font-sans font-medium">
                    {shortDate}
                  </p>
                </div>
              </div>

              {/* Weather Status & Icon */}
              <div className="flex items-center gap-3 min-w-[150px] md:flex-1">
                <div className={`p-2 rounded-xl bg-gradient-to-br ${details.bgGradient} text-white shadow-sm shrink-0`}>
                  <WeatherIcon name={details.iconName} size={18} />
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 leading-none">
                    {details.label}
                  </p>
                  <span className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-wider font-semibold font-mono">
                    WMO {code}
                  </span>
                </div>
              </div>

              {/* Stats: Precip, Wind, UV */}
              <div className="grid grid-cols-3 gap-2 md:gap-4 min-w-[200px] text-center md:text-right">
                {/* Rain */}
                <div className="flex flex-col items-center md:items-end justify-center">
                  <span className="text-[10px] text-slate-400 dark:text-slate-500 font-sans uppercase font-semibold">
                    Rain Chance
                  </span>
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-0.5">
                    <WeatherIcon name="Droplets" size={12} className="text-sky-400" />
                    {precipProb}%
                  </span>
                </div>

                {/* Wind */}
                <div className="flex flex-col items-center md:items-end justify-center">
                  <span className="text-[10px] text-slate-400 dark:text-slate-500 font-sans uppercase font-semibold">
                    Wind Max
                  </span>
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 font-mono">
                    {windSpeedMax} <span className="text-[10px] text-slate-400">km/h</span>
                  </span>
                </div>

                {/* UV Index */}
                <div className="flex flex-col items-center md:items-end justify-center">
                  <span className="text-[10px] text-slate-400 dark:text-slate-500 font-sans uppercase font-semibold">
                    Max UV
                  </span>
                  <span className={`text-xs font-bold font-mono px-1.5 py-0.5 rounded-md ${
                    uvIndex >= 8 
                      ? 'bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400' 
                      : uvIndex >= 6 
                      ? 'bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400'
                      : uvIndex >= 3
                      ? 'bg-yellow-50 dark:bg-yellow-950/20 text-yellow-600 dark:text-yellow-400'
                      : 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400'
                  }`}>
                    {uvIndex.toFixed(1)}
                  </span>
                </div>
              </div>

              {/* Temperature Bar */}
              <div className="flex items-center justify-end gap-3 min-w-[120px] ml-auto md:ml-0">
                <span className="text-xs text-slate-400 dark:text-slate-500 font-mono font-medium">
                  {minTemp}°
                </span>
                
                {/* Visual heat indicator line */}
                <div className="w-16 h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 relative overflow-hidden">
                  <div 
                    className="absolute h-full rounded-full bg-gradient-to-r from-blue-400 to-orange-400"
                    style={{
                      left: '20%',
                      right: '15%',
                    }}
                  />
                </div>

                <span className="text-xs text-slate-700 dark:text-slate-200 font-mono font-semibold">
                  {maxTemp}°
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
