import axios from 'axios';

const API_KEY = import.meta.env.VITE_WEATHER_API_KEY;
const BASE_URL = 'https://api.openweathermap.org/data/2.5';
const GEO_URL = 'https://api.openweathermap.org/geo/1.0';

// Cache configuration
const CACHE_DURATION = 10 * 60 * 1000; // 10 minutes
const cache = new Map();

class WeatherService {
  constructor() {
    this.retryAttempts = 3;
    this.retryDelay = 1000;
  }

  // Cache helper
  getCached(key) {
    const cached = cache.get(key);
    if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
      return cached.data;
    }
    cache.delete(key);
    return null;
  }

  setCache(key, data) {
    cache.set(key, { data, timestamp: Date.now() });
  }

  // Retry logic for failed requests
  async retryRequest(requestFn, attempts = this.retryAttempts) {
    try {
      return await requestFn();
    } catch (error) {
      if (attempts > 1 && error.response?.status >= 500) {
        await new Promise(resolve => setTimeout(resolve, this.retryDelay));
        return this.retryRequest(requestFn, attempts - 1);
      }
      throw error;
    }
  }

  // Geocoding - Search cities with autocomplete
  async searchCities(query) {
    if (!query || query.length < 2) return [];
    
    const cacheKey = `search_${query}`;
    const cached = this.getCached(cacheKey);
    if (cached) return cached;

    try {
      const response = await this.retryRequest(() =>
        axios.get(`${GEO_URL}/direct`, {
          params: {
            q: query,
            limit: 5,
            appid: API_KEY
          }
        })
      );
      
      const results = response.data.map(item => ({
        name: item.name,
        country: item.country,
        state: item.state,
        lat: item.lat,
        lon: item.lon,
        displayName: `${item.name}${item.state ? ', ' + item.state : ''}, ${item.country}`
      }));
      
      this.setCache(cacheKey, results);
      return results;
    } catch (error) {
      console.error('Error searching cities:', error);
      return [];
    }
  }

  // Reverse geocoding - Get city name from coordinates
  async reverseGeocode(lat, lon) {
    const cacheKey = `reverse_${lat}_${lon}`;
    const cached = this.getCached(cacheKey);
    if (cached) return cached;

    try {
      const response = await this.retryRequest(() =>
        axios.get(`${GEO_URL}/reverse`, {
          params: {
            lat,
            lon,
            limit: 1,
            appid: API_KEY
          }
        })
      );
      
      if (response.data.length > 0) {
        const location = response.data[0];
        const result = {
          name: location.name,
          country: location.country,
          state: location.state,
          displayName: `${location.name}${location.state ? ', ' + location.state : ''}, ${location.country}`
        };
        this.setCache(cacheKey, result);
        return result;
      }
      return null;
    } catch (error) {
      console.error('Error reverse geocoding:', error);
      return null;
    }
  }

  // Get current weather
  async getCurrentWeather(lat, lon, units = 'metric') {
    const cacheKey = `weather_${lat}_${lon}_${units}`;
    const cached = this.getCached(cacheKey);
    if (cached) return cached;

    try {
      const response = await this.retryRequest(() =>
        axios.get(`${BASE_URL}/weather`, {
          params: {
            lat,
            lon,
            appid: API_KEY,
            units
          }
        })
      );
      
      this.setCache(cacheKey, response.data);
      return response.data;
    } catch (error) {
      console.error('Error fetching current weather:', error);
      throw this.handleError(error);
    }
  }

  // Get weather by city name
  async getWeatherByCity(city, units = 'metric') {
    try {
      const response = await this.retryRequest(() =>
        axios.get(`${BASE_URL}/weather`, {
          params: {
            q: city,
            appid: API_KEY,
            units
          }
        })
      );
      return response.data;
    } catch (error) {
      console.error('Error fetching weather by city:', error);
      throw this.handleError(error);
    }
  }

  // Get 5-day forecast (3-hour intervals)
  async getForecast(lat, lon, units = 'metric') {
    const cacheKey = `forecast_${lat}_${lon}_${units}`;
    const cached = this.getCached(cacheKey);
    if (cached) return cached;

    try {
      const response = await this.retryRequest(() =>
        axios.get(`${BASE_URL}/forecast`, {
          params: {
            lat,
            lon,
            appid: API_KEY,
            units
          }
        })
      );
      
      this.setCache(cacheKey, response.data);
      return response.data;
    } catch (error) {
      console.error('Error fetching forecast:', error);
      throw this.handleError(error);
    }
  }

  // Get hourly forecast (next 24 hours from 5-day forecast)
  async getHourlyForecast(lat, lon, units = 'metric') {
    try {
      const forecast = await this.getForecast(lat, lon, units);
      // Take first 8 entries (24 hours / 3-hour intervals)
      return {
        ...forecast,
        list: forecast.list.slice(0, 8)
      };
    } catch (error) {
      console.error('Error fetching hourly forecast:', error);
      throw error;
    }
  }

  // Get air quality
  async getAirQuality(lat, lon) {
    const cacheKey = `air_${lat}_${lon}`;
    const cached = this.getCached(cacheKey);
    if (cached) return cached;

    try {
      const response = await this.retryRequest(() =>
        axios.get(`${BASE_URL}/air_pollution`, {
          params: {
            lat,
            lon,
            appid: API_KEY
          }
        })
      );
      
      this.setCache(cacheKey, response.data);
      return response.data;
    } catch (error) {
      console.error('Error fetching air quality:', error);
      // Air quality is optional, return null instead of throwing
      return null;
    }
  }

  // Get UV index (from current weather data)
  getUVIndex(weatherData) {
    // OpenWeatherMap free tier doesn't include UV index
    // This would require One Call API (paid) or alternative service
    return weatherData.uvi || null;
  }

  // Handle API errors
  handleError(error) {
    if (error.response) {
      switch (error.response.status) {
        case 401:
          return new Error('Invalid API key. Please check your configuration.');
        case 404:
          return new Error('Location not found. Please try a different search.');
        case 429:
          return new Error('Too many requests. Please try again later.');
        case 500:
        case 502:
        case 503:
          return new Error('Weather service temporarily unavailable. Please try again.');
        default:
          return new Error(error.response.data?.message || 'Failed to fetch weather data.');
      }
    } else if (error.request) {
      return new Error('Network error. Please check your internet connection.');
    }
    return error;
  }

  // Clear cache
  clearCache() {
    cache.clear();
  }
}

export default new WeatherService();
