export const getWeatherIcon = (weatherMain, weatherId) => {
  const hour = new Date().getHours();
  const isNight = hour < 6 || hour > 18;

  switch (weatherMain) {
    case 'Clear':
      return isNight ? '🌙' : '☀️';
    case 'Clouds':
      return '☁️';
    case 'Rain':
      return '🌧️';
    case 'Drizzle':
      return '🌦️';
    case 'Thunderstorm':
      return '⛈️';
    case 'Snow':
      return '❄️';
    case 'Mist':
    case 'Fog':
      return '🌫️';
    case 'Haze':
      return '🌫️';
    default:
      return '🌤️';
  }
};

export const getBackgroundClass = (weatherMain) => {
  const hour = new Date().getHours();
  const isNight = hour < 6 || hour > 18;

  if (isNight) return 'gradient-night';

  switch (weatherMain) {
    case 'Clear':
      return 'gradient-sunny';
    case 'Clouds':
      return 'gradient-cloudy';
    case 'Rain':
    case 'Drizzle':
    case 'Thunderstorm':
      return 'gradient-rainy';
    default:
      return 'gradient-blue';
  }
};

export const celsiusToFahrenheit = (celsius) => {
  return (celsius * 9/5) + 32;
};

export const formatTime = (timestamp) => {
  return new Date(timestamp * 1000).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit'
  });
};

export const formatDate = (timestamp) => {
  return new Date(timestamp * 1000).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric'
  });
};

export const getWindDirection = (degrees) => {
  const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const index = Math.round(degrees / 45) % 8;
  return directions[index];
};

export const getAirQualityLevel = (aqi) => {
  switch (aqi) {
    case 1:
      return { level: 'Good', color: 'text-green-500', bgColor: 'bg-green-100' };
    case 2:
      return { level: 'Fair', color: 'text-yellow-500', bgColor: 'bg-yellow-100' };
    case 3:
      return { level: 'Moderate', color: 'text-orange-500', bgColor: 'bg-orange-100' };
    case 4:
      return { level: 'Poor', color: 'text-red-500', bgColor: 'bg-red-100' };
    case 5:
      return { level: 'Very Poor', color: 'text-purple-500', bgColor: 'bg-purple-100' };
    default:
      return { level: 'Unknown', color: 'text-gray-500', bgColor: 'bg-gray-100' };
  }
};
