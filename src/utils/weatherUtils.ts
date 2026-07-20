import { WeatherRecommendation, WeatherResponse } from '../types';

export interface WeatherCodeDetails {
  label: string;
  iconName: string; // Will match Lucide icon keys
  bgGradient: string;
  themeColor: string;
}

export function getWeatherCodeDetails(code: number): WeatherCodeDetails {
  // WMO Weather interpretation codes (WW)
  switch (code) {
    case 0:
      return {
        label: 'Clear Sky',
        iconName: 'Sun',
        bgGradient: 'from-amber-400 to-orange-500',
        themeColor: 'amber-500',
      };
    case 1:
      return {
        label: 'Mainly Clear',
        iconName: 'SunDim',
        bgGradient: 'from-amber-300 to-amber-500',
        themeColor: 'amber-400',
      };
    case 2:
      return {
        label: 'Partly Cloudy',
        iconName: 'CloudSun',
        bgGradient: 'from-blue-400 to-slate-400',
        themeColor: 'blue-400',
      };
    case 3:
      return {
        label: 'Overcast',
        iconName: 'Cloud',
        bgGradient: 'from-slate-400 to-slate-600',
        themeColor: 'slate-500',
      };
    case 45:
    case 48:
      return {
        label: 'Foggy',
        iconName: 'CloudFog',
        bgGradient: 'from-zinc-300 to-zinc-500',
        themeColor: 'zinc-400',
      };
    case 51:
    case 53:
    case 55:
      return {
        label: 'Drizzle',
        iconName: 'CloudDrizzle',
        bgGradient: 'from-teal-400 to-blue-500',
        themeColor: 'teal-500',
      };
    case 56:
    case 57:
      return {
        label: 'Freezing Drizzle',
        iconName: 'CloudSnow',
        bgGradient: 'from-cyan-300 to-blue-400',
        themeColor: 'cyan-400',
      };
    case 61:
    case 63:
    case 65:
      return {
        label: 'Rain',
        iconName: 'CloudRain',
        bgGradient: 'from-blue-400 to-indigo-600',
        themeColor: 'blue-500',
      };
    case 66:
    case 67:
      return {
        label: 'Freezing Rain',
        iconName: 'CloudSnow',
        bgGradient: 'from-cyan-400 to-blue-600',
        themeColor: 'cyan-500',
      };
    case 71:
    case 73:
    case 75:
      return {
        label: 'Snowfall',
        iconName: 'Snowflake',
        bgGradient: 'from-sky-300 to-indigo-400',
        themeColor: 'sky-400',
      };
    case 77:
      return {
        label: 'Snow Grains',
        iconName: 'Snowflake',
        bgGradient: 'from-sky-200 to-sky-400',
        themeColor: 'sky-300',
      };
    case 80:
    case 81:
    case 82:
      return {
        label: 'Rain Showers',
        iconName: 'CloudRainWind',
        bgGradient: 'from-blue-400 to-blue-700',
        themeColor: 'blue-600',
      };
    case 85:
    case 86:
      return {
        label: 'Snow Showers',
        iconName: 'Snowflake',
        bgGradient: 'from-sky-300 to-blue-500',
        themeColor: 'sky-400',
      };
    case 95:
      return {
        label: 'Thunderstorm',
        iconName: 'CloudLightning',
        bgGradient: 'from-purple-500 to-slate-800',
        themeColor: 'purple-600',
      };
    case 96:
    case 99:
      return {
        label: 'Severe Thunderstorm',
        iconName: 'CloudLightning',
        bgGradient: 'from-purple-700 to-stone-900',
        themeColor: 'purple-800',
      };
    default:
      return {
        label: 'Unknown Weather',
        iconName: 'HelpCircle',
        bgGradient: 'from-slate-400 to-slate-600',
        themeColor: 'slate-500',
      };
  }
}

export function generateRecommendations(data: WeatherResponse): WeatherRecommendation[] {
  const recommendations: WeatherRecommendation[] = [];
  const currentTemp = data.current.temperature_2m;
  const currentWind = data.current.wind_speed_10m;
  const currentCode = data.current.weather_code;
  const currentPrecip = data.current.precipitation;
  
  // Daily parameters for today
  const uvIndex = data.daily.uv_index_max[0] ?? 0;
  const maxTemp = data.daily.temperature_2m_max[0] ?? currentTemp;
  const precipProb = data.daily.precipitation_probability_max?.[0] ?? (currentPrecip > 0 ? 100 : 0);

  // 1. Umbrella Recommendation
  const isRainingOrDrizzling = [51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82, 95, 96, 99].includes(currentCode);
  if (isRainingOrDrizzling || currentPrecip > 0 || precipProb >= 40) {
    recommendations.push({
      type: 'warning',
      title: 'Carry an Umbrella',
      message: isRainingOrDrizzling
        ? `It's currently raining. Keep yourself dry!`
        : `High chance of rain today (${precipProb}%). Don't get caught in the wet!`,
      iconName: 'Umbrella',
    });
  }

  // 2. High Temperature Warning
  if (currentTemp > 34 || maxTemp > 35) {
    recommendations.push({
      type: 'danger',
      title: 'High Temperature Warning',
      message: `Extreme heat advisory. Stay hydrated, avoid prolonged sun exposure, and seek air conditioning.`,
      iconName: 'Flame',
    });
  }

  // 3. Cold Weather Alert
  if (currentTemp < 6) {
    recommendations.push({
      type: 'info',
      title: 'Cold Weather Alert',
      message: `Temps are chilly today (${currentTemp.toFixed(1)}°C). Bundle up in warm layers before going outside.`,
      iconName: 'ThermometerSnowflake',
    });
  }

  // 4. Good Day for Outdoor Activities
  const isGoodSky = [0, 1, 2].includes(currentCode);
  const isComfortableTemp = currentTemp >= 16 && currentTemp <= 28;
  const isMildWind = currentWind < 18;
  if (isGoodSky && isComfortableTemp && isMildWind && precipProb < 20) {
    recommendations.push({
      type: 'success',
      title: 'Great Day for Outdoors',
      message: `Weather is pleasant, mild, and dry. Perfect for a walk, jogging, or outdoor recreation!`,
      iconName: 'Compass',
    });
  }

  // 5. Strong Wind Advisory
  if (currentWind > 25) {
    recommendations.push({
      type: 'warning',
      title: 'Strong Wind Alert',
      message: `Winds are high (${currentWind.toFixed(1)} km/h). Secure loose outdoor items and be careful walking near tall trees.`,
      iconName: 'Wind',
    });
  }

  // 6. UV Index advisory
  if (uvIndex >= 6) {
    recommendations.push({
      type: 'warning',
      title: 'High UV Exposure',
      message: `UV Index is high (${uvIndex.toFixed(1)}). Apply SPF 30+ sunscreen, wear a wide-brimmed hat, and sport sunglasses.`,
      iconName: 'Sun',
    });
  }

  // 7. Fog / Low Visibility
  if ([45, 48].includes(currentCode)) {
    recommendations.push({
      type: 'danger',
      title: 'Visibility Advisory',
      message: `Foggy conditions are restricting visibility. Drive with low beams and stay extra alert on the roads.`,
      iconName: 'EyeOff',
    });
  }

  // Default fallback if no specific alerts apply
  if (recommendations.length === 0) {
    recommendations.push({
      type: 'success',
      title: 'Stellar Day',
      message: `No severe weather alerts or rain expected. Enjoy your day!`,
      iconName: 'Smile',
    });
  }

  return recommendations;
}
