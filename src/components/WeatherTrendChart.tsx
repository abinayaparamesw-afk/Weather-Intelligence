import { useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  LineChart,
  Line,
} from 'recharts';
import { DailyWeatherData } from '../types';
import { WeatherIcon } from './WeatherIcon';

interface WeatherTrendChartProps {
  dailyData: DailyWeatherData;
}

type ChartMetric = 'temperature' | 'precipitation' | 'wind';

export function WeatherTrendChart({ dailyData }: WeatherTrendChartProps) {
  const [metric, setMetric] = useState<ChartMetric>('temperature');

  // Format daily data into Recharts friendly array
  const chartData = dailyData.time.map((dateStr, index) => {
    const date = new Date(dateStr);
    const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
    const dayNum = date.getDate();
    const formattedDate = `${dayName} ${dayNum}`;

    return {
      dateLabel: formattedDate,
      fullDate: dateStr,
      tempMax: dailyData.temperature_2m_max?.[index] !== undefined ? Math.round(dailyData.temperature_2m_max[index]) : 0,
      tempMin: dailyData.temperature_2m_min?.[index] !== undefined ? Math.round(dailyData.temperature_2m_min[index]) : 0,
      precipProb: dailyData.precipitation_probability_max?.[index] ?? 0,
      windMax: dailyData.wind_speed_10m_max?.[index] !== undefined ? Math.round(dailyData.wind_speed_10m_max[index]) : 0,
      precipSum: dailyData.precipitation_sum?.[index] ?? 0,
    };
  });

  const getCustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-900/95 border border-slate-700/60 p-3.5 rounded-xl shadow-xl backdrop-blur-md text-xs font-sans text-slate-100">
          <p className="font-semibold text-slate-300 mb-2 border-b border-slate-800 pb-1">{label}</p>
          {payload.map((pld: any) => (
            <div key={pld.name} className="flex items-center justify-between gap-6 py-0.5">
              <span className="flex items-center gap-1.5" style={{ color: pld.color }}>
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: pld.color }}></span>
                {pld.name}:
              </span>
              <span className="font-mono font-medium">
                {pld.value}
                {metric === 'temperature' ? '°C' : metric === 'precipitation' ? '%' : ' km/h'}
              </span>
            </div>
          ))}
          {metric === 'precipitation' && payload[0]?.payload?.precipSum > 0 && (
            <p className="mt-1.5 text-[11px] text-slate-400 font-mono italic">
              Expected sum: {payload[0].payload.precipSum.toFixed(1)} mm
            </p>
          )}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-white/90 dark:bg-slate-900/90 border border-slate-100 dark:border-slate-800/80 p-5 md:p-6 rounded-3xl shadow-sm transition-all" id="weather-trend-card">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 font-sans tracking-tight">
            Weather Forecast Trends
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Analyze shifts in core weather patterns over the upcoming week
          </p>
        </div>

        {/* Tab Controls */}
        <div className="flex bg-slate-100 dark:bg-slate-800/60 p-1 rounded-xl self-stretch sm:self-auto" id="chart-metrics-tabs">
          <button
            onClick={() => setMetric('temperature')}
            className={`flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
              metric === 'temperature'
                ? 'bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
            id="metric-temp-btn"
          >
            <WeatherIcon name="Thermometer" size={14} />
            <span>Temp</span>
          </button>
          <button
            onClick={() => setMetric('precipitation')}
            className={`flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
              metric === 'precipitation'
                ? 'bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
            id="metric-precip-btn"
          >
            <WeatherIcon name="CloudRain" size={14} />
            <span>Precipitation</span>
          </button>
          <button
            onClick={() => setMetric('wind')}
            className={`flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
              metric === 'wind'
                ? 'bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
            id="metric-wind-btn"
          >
            <WeatherIcon name="Wind" size={14} />
            <span>Wind</span>
          </button>
        </div>
      </div>

      <div className="w-full h-72 md:h-80" id="chart-container">
        <ResponsiveContainer width="100%" height="100%">
          {metric === 'temperature' ? (
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorTempMax" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f97316" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#f97316" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient id="colorTempMin" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" className="dark:stroke-slate-800" />
              <XAxis
                dataKey="dateLabel"
                tickLine={false}
                axisLine={false}
                tick={{ fill: '#64748b', fontSize: 11 }}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                tick={{ fill: '#64748b', fontSize: 11 }}
                domain={['dataMin - 3', 'dataMax + 3']}
                unit="°"
              />
              <Tooltip content={getCustomTooltip} />
              <Legend verticalAlign="top" height={36} iconType="circle" wrapperStyle={{ fontSize: '11px' }} />
              <Area
                type="monotone"
                dataKey="tempMax"
                name="High Temp"
                stroke="#f97316"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#colorTempMax)"
                activeDot={{ r: 6 }}
              />
              <Area
                type="monotone"
                dataKey="tempMin"
                name="Low Temp"
                stroke="#3b82f6"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#colorTempMin)"
                activeDot={{ r: 6 }}
              />
            </AreaChart>
          ) : metric === 'precipitation' ? (
            <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" className="dark:stroke-slate-800" />
              <XAxis
                dataKey="dateLabel"
                tickLine={false}
                axisLine={false}
                tick={{ fill: '#64748b', fontSize: 11 }}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                tick={{ fill: '#64748b', fontSize: 11 }}
                domain={[0, 100]}
                unit="%"
              />
              <Tooltip content={getCustomTooltip} />
              <Legend verticalAlign="top" height={36} iconType="circle" wrapperStyle={{ fontSize: '11px' }} />
              <Bar
                dataKey="precipProb"
                name="Rain Probability"
                fill="#38bdf8"
                radius={[4, 4, 0, 0]}
                maxBarSize={32}
              />
            </BarChart>
          ) : (
            <LineChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" className="dark:stroke-slate-800" />
              <XAxis
                dataKey="dateLabel"
                tickLine={false}
                axisLine={false}
                tick={{ fill: '#64748b', fontSize: 11 }}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                tick={{ fill: '#64748b', fontSize: 11 }}
                domain={['dataMin - 5', 'dataMax + 5']}
                unit=" km/h"
              />
              <Tooltip content={getCustomTooltip} />
              <Legend verticalAlign="top" height={36} iconType="circle" wrapperStyle={{ fontSize: '11px' }} />
              <Line
                type="monotone"
                dataKey="windMax"
                name="Max Wind Speed"
                stroke="#10b981"
                strokeWidth={2.5}
                dot={{ stroke: '#10b981', strokeWidth: 1.5, r: 4, fill: '#fff' }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
}
