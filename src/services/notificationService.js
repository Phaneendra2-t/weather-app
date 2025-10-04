class NotificationService {
  constructor() {
    this.permission = 'default';
    this.previousWeather = null;
    this.previousLocation = null;
    this.monitoringInterval = null;
    this.temperatureThreshold = 5; // degrees
    this.distanceThreshold = 10000; // meters (10km)
  }

  async requestPermission() {
    if ('Notification' in window) {
      const permission = await Notification.requestPermission();
      this.permission = permission;
      return permission === 'granted';
    }
    return false;
  }

  sendNotification(title, options = {}) {
    if (this.permission === 'granted' && 'Notification' in window) {
      const notification = new Notification(title, {
        icon: '/vite.svg',
        badge: '/vite.svg',
        vibrate: [200, 100, 200],
        ...options
      });

      // Auto-close after 10 seconds unless requireInteraction is true
      if (!options.requireInteraction) {
        setTimeout(() => notification.close(), 10000);
      }

      return notification;
    }
    return null;
  }

  // Calculate distance between two coordinates (Haversine formula)
  calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371e3; // Earth's radius in meters
    const φ1 = lat1 * Math.PI / 180;
    const φ2 = lat2 * Math.PI / 180;
    const Δφ = (lat2 - lat1) * Math.PI / 180;
    const Δλ = (lon2 - lon1) * Math.PI / 180;

    const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c; // Distance in meters
  }

  // Check for location change
  checkLocationChange(currentLocation, currentWeather) {
    if (!this.previousLocation) {
      this.previousLocation = currentLocation;
      return;
    }

    const distance = this.calculateDistance(
      this.previousLocation.lat,
      this.previousLocation.lon,
      currentLocation.lat,
      currentLocation.lon
    );

    if (distance > this.distanceThreshold) {
      this.sendNotification('📍 Location Changed', {
        body: `You've moved ${Math.round(distance / 1000)}km. Weather updated for ${currentWeather.name}`,
        tag: 'location-change',
        icon: '/vite.svg'
      });
      this.previousLocation = currentLocation;
      this.previousWeather = null; // Reset to avoid false weather change alerts
    }
  }

  // Enhanced weather change detection
  checkWeatherChange(currentWeather, locationName = '') {
    if (!this.previousWeather) {
      this.previousWeather = currentWeather;
      return {
        hasChanges: false,
        changes: []
      };
    }

    const prev = this.previousWeather;
    const curr = currentWeather;
    const changes = [];

    // Temperature change (configurable threshold)
    const tempDiff = Math.abs(curr.main.temp - prev.main.temp);
    if (tempDiff >= this.temperatureThreshold) {
      const direction = curr.main.temp > prev.main.temp ? 'increased' : 'decreased';
      changes.push({
        type: 'temperature',
        severity: tempDiff >= 10 ? 'high' : 'medium',
        message: `Temperature ${direction} by ${Math.round(tempDiff)}°`
      });
      
      this.sendNotification(`🌡️ Temperature Alert: ${locationName}`, {
        body: `Temperature changed from ${Math.round(prev.main.temp)}° to ${Math.round(curr.main.temp)}°`,
        tag: 'temperature-change',
        requireInteraction: tempDiff >= 10
      });
    }

    // Weather condition change
    if (curr.weather[0].main !== prev.weather[0].main) {
      changes.push({
        type: 'condition',
        severity: 'medium',
        message: `Weather changed to ${curr.weather[0].main}`
      });

      this.sendNotification(`🌤️ Weather Update: ${locationName}`, {
        body: `Conditions changed from ${prev.weather[0].main} to ${curr.weather[0].main}`,
        tag: 'weather-change'
      });
    }

    // Severe weather alerts
    const severeConditions = ['Thunderstorm', 'Tornado', 'Hurricane', 'Squall'];
    if (severeConditions.includes(curr.weather[0].main)) {
      changes.push({
        type: 'severe',
        severity: 'high',
        message: `${curr.weather[0].main} alert`
      });

      this.sendNotification(`⚠️ Severe Weather Alert: ${locationName}`, {
        body: `${curr.weather[0].main} detected in your area. Stay safe and seek shelter!`,
        tag: 'severe-weather',
        requireInteraction: true,
        vibrate: [300, 100, 300, 100, 300]
      });
    }

    // Rain starting
    if (curr.weather[0].main === 'Rain' && prev.weather[0].main !== 'Rain') {
      changes.push({
        type: 'rain',
        severity: 'low',
        message: 'Rain starting'
      });

      this.sendNotification(`🌧️ Rain Alert: ${locationName}`, {
        body: 'It\'s starting to rain. Don\'t forget your umbrella!',
        tag: 'rain-alert'
      });
    }

    // Rain stopping
    if (prev.weather[0].main === 'Rain' && curr.weather[0].main !== 'Rain') {
      changes.push({
        type: 'rain-stop',
        severity: 'low',
        message: 'Rain stopped'
      });

      this.sendNotification(`☀️ Weather Clearing: ${locationName}`, {
        body: 'The rain has stopped!',
        tag: 'rain-stop'
      });
    }

    // Snow alert
    if (curr.weather[0].main === 'Snow') {
      changes.push({
        type: 'snow',
        severity: 'medium',
        message: 'Snow conditions'
      });

      if (prev.weather[0].main !== 'Snow') {
        this.sendNotification(`❄️ Snow Alert: ${locationName}`, {
          body: 'Snow is falling. Drive carefully!',
          tag: 'snow-alert'
        });
      }
    }

    // Humidity extreme changes
    const humidityDiff = Math.abs(curr.main.humidity - prev.main.humidity);
    if (humidityDiff >= 30) {
      changes.push({
        type: 'humidity',
        severity: 'low',
        message: `Humidity changed by ${humidityDiff}%`
      });
    }

    // Wind speed significant change
    const windDiff = Math.abs(curr.wind.speed - prev.wind.speed);
    if (windDiff >= 5) {
      changes.push({
        type: 'wind',
        severity: windDiff >= 10 ? 'high' : 'medium',
        message: `Wind speed changed by ${Math.round(windDiff)} m/s`
      });

      if (windDiff >= 10) {
        this.sendNotification(`💨 Wind Alert: ${locationName}`, {
          body: `Strong winds detected: ${Math.round(curr.wind.speed)} m/s`,
          tag: 'wind-alert'
        });
      }
    }

    this.previousWeather = currentWeather;

    return {
      hasChanges: changes.length > 0,
      changes
    };
  }

  // Start monitoring weather changes
  startMonitoring(checkWeatherFn, intervalMinutes = 30) {
    if (this.monitoringInterval) {
      this.stopMonitoring();
    }

    this.monitoringInterval = setInterval(() => {
      checkWeatherFn();
    }, intervalMinutes * 60 * 1000);
  }

  // Stop monitoring
  stopMonitoring() {
    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
      this.monitoringInterval = null;
    }
  }

  // Send location change notification
  sendLocationChangeNotification(cityName) {
    this.sendNotification('📍 Location Updated', {
      body: `Now showing weather for ${cityName}`,
      tag: 'location-change'
    });
  }

  // Send welcome notification
  sendWelcomeNotification() {
    this.sendNotification('🌤️ Weather Notifications Enabled', {
      body: 'You will receive alerts for significant weather changes!',
      tag: 'welcome'
    });
  }

  // Reset previous state
  reset() {
    this.previousWeather = null;
    this.previousLocation = null;
  }

  // Set custom thresholds
  setThresholds(temperature, distance) {
    if (temperature) this.temperatureThreshold = temperature;
    if (distance) this.distanceThreshold = distance;
  }
}

export default new NotificationService();
