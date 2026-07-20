import React, { useState, useEffect } from 'react';
import { 
  Search, 
  MapPin, 
  Thermometer, 
  Droplets, 
  Wind, 
  Compass, 
  Star, 
  RefreshCw, 
  TrendingUp, 
  Info,
  ChevronRight,
  Sparkles,
  Sun,
  X,
  AlertCircle
} from 'lucide-react';

// Core Types
import { 
  SavedCity, 
  WeatherResponse, 
  CityGeocodeResult, 
  GeocodingResponse 
} from './types';

// Components
import { WeatherIcon } from './components/WeatherIcon';
import { WeatherTrendChart } from './components/WeatherTrendChart';
import { Recommendations } from './components/Recommendations';
import { DailyForecastList } from './components/DailyForecastList';
import { HourlyForecastScroll } from './components/HourlyForecastScroll';

// Utilities
import { 
  getWeatherCodeDetails, 
  generateRecommendations 
} from './utils/weatherUtils';

// Popular default cities to display when starting or quick switching
const PRESETS: SavedCity[] = [
  { id: 'london-51.5085-0.1257', name: 'London', country: 'United Kingdom', latitude: 51.5085, longitude: -0.1257, country_code: 'GB' },
  { id: 'tokyo-35.6895-139.6917', name: 'Tokyo', country: 'Japan', latitude: 35.6895, longitude: 139.6917, country_code: 'JP' },
  { id: 'new-york-40.7128-74.006', name: 'New York', country: 'United States', latitude: 40.7128, longitude: -74.006, country_code: 'US' },
  { id: 'sydney-33.8688-151.2093', name: 'Sydney', country: 'Australia', latitude: -33.8688, longitude: 151.2093, country_code: 'AU' },
  { id: 'paris-48.8566-2.3522', name: 'Paris', country: 'France', latitude: 48.8566, longitude: 2.3522, country_code: 'FR' },
];

export default function App() {
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [geocodeResults, setGeocodeResults] = useState<CityGeocodeResult[]>([]);
  const [selectedCity, setSelectedCity] = useState<SavedCity>(PRESETS[2]); // Default: New York
  const [weatherData, setWeatherData] = useState<WeatherResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showDropdown, setShowDropdown] = useState(false);
  
  // Favorites persisted in LocalStorage
  const [favorites, setFavorites] = useState<SavedCity[]>(() => {
    const saved = localStorage.getItem('weather_intelligence_favorites');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return PRESETS;
      }
    }
    return PRESETS;
  });

  // Track search query and fetch live suggestions (debounced conceptually via effect)
  useEffect(() => {
    if (!searchQuery.trim() || searchQuery.length < 2) {
      setGeocodeResults([]);
      setShowDropdown(false);
      return;
    }

    const delayDebounce = setTimeout(async () => {
      try {
        setIsSearching(true);
        const res = await fetch(
          `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(searchQuery)}&count=5&language=en&format=json`
        );
        const data: GeocodingResponse = await res.json();
        if (data.results && data.results.length > 0) {
          setGeocodeResults(data.results);
          setShowDropdown(true);
        } else {
          setGeocodeResults([]);
          setShowDropdown(false);
        }
      } catch (err) {
        console.error('Error fetching geocoding suggestion', err);
      } finally {
        setIsSearching(false);
      }
    }, 400);

    return () => clearTimeout(delayDebounce);
  }, [searchQuery]);

  // Save favorites to localStorage
  useEffect(() => {
    localStorage.setItem('weather_intelligence_favorites', JSON.stringify(favorites));
  }, [favorites]);

  // Click outside to close geocode search suggestions dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const searchSection = document.getElementById('search-section');
      if (searchSection && !searchSection.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Fetch weather data for the selected city
  const fetchWeather = async (city: SavedCity) => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${city.latitude}&longitude=${city.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m,wind_direction_10m&hourly=temperature_2m,precipitation_probability,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,uv_index_max,wind_speed_10m_max,precipitation_sum,precipitation_probability_max&timezone=auto`;
      
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Weather API returned status ${response.status}`);
      }
      
      const data: WeatherResponse = await response.json();
      if (!data || !data.current || !data.daily) {
        throw new Error("Invalid response format received from weather service.");
      }

      setWeatherData(data);
      setSelectedCity(city);
      // Persist last viewed city
      localStorage.setItem('weather_intelligence_last_city', JSON.stringify(city));
    } catch (err: any) {
      console.error('Failed fetching weather data', err);
      setErrorMessage(`Could not load weather information for ${city.name}: ${err?.message || err}. Please check your connection.`);
    } finally {
      setIsLoading(false);
    }
  };

  // On mount: load last viewed city, or default to New York
  useEffect(() => {
    const lastSaved = localStorage.getItem('weather_intelligence_last_city');
    if (lastSaved) {
      try {
        const cityObj = JSON.parse(lastSaved);
        fetchWeather(cityObj);
        return;
      } catch (e) {
        // Fallback to default
      }
    }
    fetchWeather(PRESETS[2]);
  }, []);

  // Handle manual submit of the search box
  const handleSearchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const query = searchQuery.trim();
    if (!query) {
      setErrorMessage('Please type a city name to search.');
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);
    setShowDropdown(false);

    try {
      const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=1&language=en&format=json`;
      const res = await fetch(geoUrl);
      if (!res.ok) {
        throw new Error(`Geocoding service returned status ${res.status}`);
      }
      const data: GeocodingResponse = await res.json();

      if (!data.results || data.results.length === 0) {
        setErrorMessage(`No matching locations found for "${query}". Check the spelling and try again.`);
        setIsLoading(false);
        return;
      }

      const topResult = data.results[0];
      const selectedCityObj: SavedCity = {
        id: `${topResult.name.toLowerCase()}-${topResult.latitude}-${topResult.longitude}`,
        name: topResult.name,
        country: topResult.country,
        admin1: topResult.admin1,
        latitude: topResult.latitude,
        longitude: topResult.longitude,
        country_code: topResult.country_code,
      };

      setSearchQuery('');
      fetchWeather(selectedCityObj);
    } catch (err: any) {
      console.error('Search error', err);
      setErrorMessage(`Search failed: ${err?.message || err}. Check your connection or try again.`);
      setIsLoading(false);
    }
  };

  // Toggle favorite state
  const isFavorite = favorites.some((f) => f.id === selectedCity.id);
  const toggleFavorite = () => {
    if (isFavorite) {
      setFavorites(favorites.filter((f) => f.id !== selectedCity.id));
    } else {
      setFavorites([...favorites, selectedCity]);
    }
  };

  // Remove a favorite from the side list directly
  const removeFavorite = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setFavorites(favorites.filter((f) => f.id !== id));
  };

  // Get current weather styling gradients
  const activeWeatherDetails = weatherData 
    ? getWeatherCodeDetails(weatherData.current.weather_code) 
    : getWeatherCodeDetails(0);

  const recommendations = weatherData ? generateRecommendations(weatherData) : [];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 flex flex-col font-sans transition-colors duration-300">
      {/* Top Banner Header */}
      <header className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-100 dark:border-slate-800/80 sticky top-0 z-50 transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          
          {/* Logo Brand */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-blue-500/15">
              <Sun className="w-5.5 h-5.5 animate-spin-slow" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 flex items-center gap-1.5 font-sans">
                Weather Intelligence
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 font-semibold border border-blue-100/40">
                  Dashboard
                </span>
              </h1>
              <p className="text-[11px] text-slate-400 dark:text-slate-500">
                Precision forecasts driven by open-meteo telemetry
              </p>
            </div>
          </div>

          {/* Search Box & Suggestions Dropdown */}
          <div className="w-full sm:max-w-md" id="search-section">
            <form onSubmit={handleSearchSubmit} className="flex gap-2 items-center w-full">
              <div className="relative flex-1">
                <div className="absolute left-4 top-0 bottom-0 flex items-center text-slate-400 dark:text-slate-500 pointer-events-none">
                  <Search size={16} />
                </div>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search weather by city..."
                  className="w-full pl-11 pr-10 py-2.5 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/70 dark:bg-slate-900/50 text-sm font-medium placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/35 focus:border-blue-500 focus:bg-white dark:focus:bg-slate-900 transition-all"
                  id="city-search-input"
                />
                
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-4 top-0 bottom-0 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                    id="clear-search-btn"
                  >
                    <X size={14} />
                  </button>
                )}

                {/* Suggestions Dropdown */}
                {showDropdown && geocodeResults.length > 0 && (
                  <div 
                    className="absolute left-0 right-0 mt-2 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 rounded-2xl shadow-xl z-50 overflow-hidden divide-y divide-slate-100 dark:divide-slate-800/50"
                    id="search-suggestions-dropdown"
                  >
                    {geocodeResults.map((result) => (
                      <button
                        type="button"
                        key={result.id}
                        onClick={() => {
                          const selected: SavedCity = {
                            id: `${result.name.toLowerCase()}-${result.latitude}-${result.longitude}`,
                            name: result.name,
                            country: result.country,
                            admin1: result.admin1,
                            latitude: result.latitude,
                            longitude: result.longitude,
                            country_code: result.country_code,
                          };
                          setSearchQuery('');
                          setShowDropdown(false);
                          fetchWeather(selected);
                        }}
                        className="w-full px-4 py-3 text-left flex items-center justify-between text-xs hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-all group"
                      >
                        <div className="flex items-center gap-2.5">
                          <MapPin size={13} className="text-slate-400 group-hover:text-blue-500 transition-colors" />
                          <div>
                            <span className="font-semibold text-slate-700 dark:text-slate-200">
                              {result.name}
                            </span>
                            {result.admin1 && (
                              <span className="text-[10px] text-slate-400 ml-1.5 font-medium">
                                {result.admin1}
                              </span>
                            )}
                            {result.country && (
                              <span className="text-[10px] text-slate-400 ml-1">
                                • {result.country}
                              </span>
                            )}
                          </div>
                        </div>
                        {result.country_code && (
                          <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 font-semibold">
                            {result.country_code}
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <button
                type="submit"
                className="px-5 py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white text-sm font-semibold transition-all shadow-md shadow-blue-500/10 hover:shadow-blue-500/20 active:scale-95 flex items-center gap-1.5 shrink-0"
                id="search-submit-btn"
              >
                <Search size={14} />
                <span>Search</span>
              </button>
            </form>
          </div>
        </div>
      </header>

      {/* Main App Content Layout */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-8">
        
        {/* Error message Alert banner */}
        {errorMessage && (
          <div 
            className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-100 dark:bg-rose-950/20 dark:border-rose-900/30 text-rose-800 dark:text-rose-300 text-sm flex items-start gap-3.5 shadow-sm"
            id="error-alert-banner"
          >
            <AlertCircle size={18} className="text-rose-500 shrink-0 mt-0.5" />
            <div className="flex-1">
              <span className="font-semibold">Weather Advisory Error</span>
              <p className="text-xs text-rose-700/90 dark:text-rose-400/90 mt-1">{errorMessage}</p>
            </div>
            <button 
              onClick={() => setErrorMessage(null)} 
              className="text-rose-400 hover:text-rose-600 dark:hover:text-slate-300"
            >
              <X size={14} />
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8 items-start">
          
          {/* LEFT AREA: Search, Presets, Current Weather Card (4 columns) */}
          <div className="lg:col-span-4 space-y-6 md:space-y-8">
            
            {/* Saved Cities & Presets Sidebar Box */}
            <div className="bg-white/95 dark:bg-slate-900/95 border border-slate-100 dark:border-slate-800/80 p-5 rounded-3xl shadow-sm" id="favorites-box">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Star size={14} className="text-amber-500 fill-amber-500" />
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 font-sans">
                    Saved Watchlist
                  </h3>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-50 dark:bg-slate-800 text-slate-400">
                  {favorites.length} Locations
                </span>
              </div>

              {favorites.length === 0 ? (
                <div className="text-center py-6 px-4 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
                  <p className="text-xs text-slate-400 font-sans">No saved cities in your watchlist.</p>
                  <p className="text-[10px] text-slate-400 font-sans mt-0.5">Click the star icon on active weather card to save.</p>
                </div>
              ) : (
                <div className="space-y-2.5 max-h-[220px] overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-slate-800" id="favorites-list">
                  {favorites.map((fav) => {
                    const isCurrent = fav.id === selectedCity.id;
                    return (
                      <div
                        key={fav.id}
                        onClick={() => fetchWeather(fav)}
                        className={`group w-full p-3 rounded-2xl border text-left flex items-center justify-between cursor-pointer transition-all ${
                          isCurrent 
                            ? 'bg-blue-500/10 border-blue-500/40 dark:border-blue-500/30 text-blue-700 dark:text-blue-400 font-semibold' 
                            : 'bg-slate-50/50 dark:bg-slate-800/20 border-slate-100 dark:border-slate-800 hover:border-slate-200 dark:hover:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/40 text-slate-700 dark:text-slate-300'
                        }`}
                        id={`favorite-item-${fav.id}`}
                      >
                        <div className="flex items-center gap-2 overflow-hidden">
                          <MapPin size={12} className={`shrink-0 ${isCurrent ? 'text-blue-500' : 'text-slate-400'}`} />
                          <div className="truncate">
                            <p className="text-xs font-semibold leading-tight">{fav.name}</p>
                            <span className="text-[10px] text-slate-400 font-medium">
                              {fav.admin1 ? `${fav.admin1}, ` : ''}{fav.country}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            onClick={(e) => removeFavorite(e, fav.id)}
                            className="p-1 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 opacity-0 group-hover:opacity-100 transition-opacity"
                            title="Remove from Watchlist"
                            id={`remove-fav-${fav.id}`}
                          >
                            <X size={12} />
                          </button>
                          <ChevronRight size={12} className="text-slate-400 group-hover:translate-x-0.5 transition-transform" />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Core Current Weather Status Card */}
            {isLoading && !weatherData ? (
              // Loading Skeleton
              <div className="bg-white/95 dark:bg-slate-900/95 border border-slate-100 dark:border-slate-800/80 p-6 rounded-3xl shadow-sm space-y-6 animate-pulse">
                <div className="flex justify-between items-center">
                  <div className="h-6 w-1/3 bg-slate-200 dark:bg-slate-800 rounded-lg"></div>
                  <div className="h-6 w-8 bg-slate-200 dark:bg-slate-800 rounded-lg"></div>
                </div>
                <div className="flex justify-between items-center">
                  <div className="space-y-2 flex-1">
                    <div className="h-12 w-2/3 bg-slate-200 dark:bg-slate-800 rounded-lg"></div>
                    <div className="h-4 w-1/2 bg-slate-200 dark:bg-slate-800 rounded-lg"></div>
                  </div>
                  <div className="w-16 h-16 bg-slate-200 dark:bg-slate-800 rounded-2xl"></div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="h-14 bg-slate-200 dark:bg-slate-800 rounded-xl"></div>
                  <div className="h-14 bg-slate-200 dark:bg-slate-800 rounded-xl"></div>
                </div>
              </div>
            ) : weatherData ? (
              // Real Weather Card
              <div className="bg-white/95 dark:bg-slate-900/95 border border-slate-100 dark:border-slate-800/80 rounded-3xl shadow-sm overflow-hidden" id="current-weather-dashboard">
                
                {/* Weather Accent Banner */}
                <div className={`p-6 bg-gradient-to-br ${activeWeatherDetails.bgGradient} text-white relative overflow-hidden`} id="active-weather-banner">
                  <div className="absolute right-0 bottom-0 opacity-10 pointer-events-none">
                    <WeatherIcon name={activeWeatherDetails.iconName} size={150} />
                  </div>

                  <div className="flex justify-between items-start relative z-10">
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5 bg-white/15 backdrop-blur-md px-2.5 py-1 rounded-xl w-fit">
                        <MapPin size={11.5} />
                        <span className="text-[10px] font-bold uppercase tracking-wider">
                          Current Weather
                        </span>
                      </div>
                      <h2 className="text-xl font-black font-sans tracking-tight pt-1.5">
                        {selectedCity.name}
                      </h2>
                      <p className="text-[11px] text-white/80 font-medium">
                        {selectedCity.admin1 ? `${selectedCity.admin1}, ` : ''}{selectedCity.country}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      {/* Refresh Button */}
                      <button
                        onClick={() => fetchWeather(selectedCity)}
                        className={`p-2 rounded-xl bg-white/10 hover:bg-white/20 active:scale-95 transition-all text-white border border-white/10 ${isLoading ? 'animate-spin' : ''}`}
                        title="Reload Live telemetry"
                        id="refresh-weather-btn"
                      >
                        <RefreshCw size={13} />
                      </button>

                      {/* Favorite star */}
                      <button
                        onClick={toggleFavorite}
                        className={`p-2 rounded-xl border transition-all active:scale-95 ${
                          isFavorite 
                            ? 'bg-amber-400 text-slate-900 border-amber-300 shadow-sm' 
                            : 'bg-white/10 hover:bg-white/20 text-white border-white/10'
                        }`}
                        title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
                        id="toggle-fav-btn"
                      >
                        <Star size={13} className={isFavorite ? 'fill-current' : ''} />
                      </button>
                    </div>
                  </div>

                  {/* Temperature Info Row */}
                  <div className="flex items-end justify-between mt-8 relative z-10">
                    <div>
                      <div className="flex items-start">
                        <span className="text-5xl md:text-6xl font-black font-mono leading-none tracking-tighter">
                          {Math.round(weatherData.current.temperature_2m)}
                        </span>
                        <span className="text-2xl font-black font-mono leading-none">°C</span>
                      </div>
                      <p className="text-[11px] font-semibold text-white/80 mt-1.5 flex items-center gap-1">
                        <Thermometer size={12} className="text-orange-300" />
                        Feels like {Math.round(weatherData.current.apparent_temperature)}°C
                      </p>
                    </div>

                    <div className="text-right flex flex-col items-end">
                      <div className="p-3 rounded-2xl bg-white/15 backdrop-blur-md shadow-inner border border-white/10">
                        <WeatherIcon name={activeWeatherDetails.iconName} size={36} className="text-amber-100" />
                      </div>
                      <p className="text-sm font-bold mt-2 font-sans">
                        {activeWeatherDetails.label}
                      </p>
                      <span className="text-[9px] text-white/70 font-mono font-medium">
                        WMO code: {weatherData.current.weather_code}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Weather Metrics Detail List */}
                <div className="p-5 space-y-4" id="current-weather-metrics">
                  <div className="grid grid-cols-2 gap-3">
                    
                    {/* Humidity */}
                    <div className="p-3.5 bg-slate-50 dark:bg-slate-800/30 border border-slate-100 dark:border-slate-800/60 rounded-2xl flex items-center gap-3">
                      <div className="p-2 bg-blue-100/60 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 rounded-xl">
                        <Droplets size={16} />
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 dark:text-slate-500 font-sans uppercase font-bold block leading-none">
                          Humidity
                        </span>
                        <span className="text-sm font-bold text-slate-800 dark:text-slate-200 font-mono block mt-1">
                          {weatherData.current.relative_humidity_2m}%
                        </span>
                      </div>
                    </div>

                    {/* Wind Speed */}
                    <div className="p-3.5 bg-slate-50 dark:bg-slate-800/30 border border-slate-100 dark:border-slate-800/60 rounded-2xl flex items-center gap-3">
                      <div className="p-2 bg-emerald-100/60 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 rounded-xl">
                        <Wind size={16} />
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 dark:text-slate-500 font-sans uppercase font-bold block leading-none">
                          Wind Speed
                        </span>
                        <span className="text-sm font-bold text-slate-800 dark:text-slate-200 font-mono block mt-1">
                          {weatherData.current.wind_speed_10m.toFixed(1)} <span className="text-[10px] font-sans">km/h</span>
                        </span>
                      </div>
                    </div>

                    {/* Wind Direction */}
                    <div className="p-3.5 bg-slate-50 dark:bg-slate-800/30 border border-slate-100 dark:border-slate-800/60 rounded-2xl flex items-center gap-3">
                      <div className="p-2 bg-amber-100/60 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 rounded-xl">
                        <Compass size={16} />
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 dark:text-slate-500 font-sans uppercase font-bold block leading-none">
                          Wind Dir
                        </span>
                        <span className="text-sm font-bold text-slate-800 dark:text-slate-200 font-mono block mt-1">
                          {weatherData.current.wind_direction_10m}°
                        </span>
                      </div>
                    </div>

                    {/* Rain Sum Today */}
                    <div className="p-3.5 bg-slate-50 dark:bg-slate-800/30 border border-slate-100 dark:border-slate-800/60 rounded-2xl flex items-center gap-3">
                      <div className="p-2 bg-sky-100/60 dark:bg-sky-950/40 text-sky-600 dark:text-sky-400 rounded-xl">
                        <WeatherIcon name="CloudRain" size={16} />
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 dark:text-slate-500 font-sans uppercase font-bold block leading-none">
                          Rain Sum
                        </span>
                        <span className="text-sm font-bold text-slate-800 dark:text-slate-200 font-mono block mt-1">
                          {weatherData.daily.precipitation_sum[0]?.toFixed(1) ?? '0.0'} <span className="text-[10px] font-sans">mm</span>
                        </span>
                      </div>
                    </div>

                  </div>

                  {/* Coordinate and Elevation Telemetry */}
                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800/60 flex items-center justify-between text-[10px] text-slate-400 dark:text-slate-500 font-mono">
                    <span>Elevation: {weatherData.elevation}m</span>
                    <span>Lat: {weatherData.latitude.toFixed(2)}° Lng: {weatherData.longitude.toFixed(2)}°</span>
                  </div>
                </div>

              </div>
            ) : (
              <div className="text-center py-10 px-6 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl shadow-sm">
                <Info size={24} className="text-blue-500 mx-auto mb-3" />
                <p className="text-xs text-slate-500 dark:text-slate-400">Search a city to load meteorological statistics.</p>
              </div>
            )}
          </div>

          {/* RIGHT AREA: Hourly forecast, trends, recommendations, and 7-day forecast (8 columns) */}
          <div className="lg:col-span-8 space-y-6 md:space-y-8">
            {isLoading && !weatherData ? (
              // Massive Skeleton Loader
              <div className="space-y-6 animate-pulse">
                <div className="h-44 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl"></div>
                <div className="h-80 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl"></div>
              </div>
            ) : weatherData ? (
              <>
                {/* 1. Hourly Forecast Carousel */}
                <HourlyForecastScroll 
                  hourlyData={weatherData.hourly} 
                  currentTimeString={weatherData.current.time} 
                />

                {/* 2. Interactive Weather Trend Chart */}
                <WeatherTrendChart dailyData={weatherData.daily} />

                {/* 3. Grid for Recommendations and 7-day extended details */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 items-start">
                  {/* Smart Advice and Alerts */}
                  <div className="h-full">
                    <Recommendations recommendations={recommendations} />
                  </div>

                  {/* 7-day Forecast list */}
                  <div className="h-full">
                    <DailyForecastList dailyData={weatherData.daily} />
                  </div>
                </div>
              </>
            ) : (
              <div className="text-center py-20 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl shadow-sm">
                <p className="text-sm text-slate-500 dark:text-slate-400">Please search a city or pick one from preset list to start.</p>
              </div>
            )}
          </div>

        </div>

      </main>

      {/* Footer block */}
      <footer className="mt-auto bg-white/70 dark:bg-slate-900/60 border-t border-slate-100 dark:border-slate-800/80 py-4 transition-all">
        <div className="max-w-7xl mx-auto px-4 text-center text-[10px] text-slate-400 dark:text-slate-500 flex flex-col sm:flex-row justify-between items-center gap-2">
          <span>Powered by Open-Meteo Geocoding & Forecast APIs (No Key Required)</span>
          <span>© 2026 Weather Intelligence Dashboard • abinaya.paramesw@tigeranalytics.com</span>
        </div>
      </footer>
    </div>
  );
}
