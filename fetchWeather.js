const axios = require("axios");

// Algiers coordinates
const LATITUDE = 36.75;
const LONGITUDE = 3.06;

const URL =
  "https://api.open-meteo.com/v1/forecast" +
  `?latitude=${LATITUDE}&longitude=${LONGITUDE}` +
  "&current=temperature_2m,relative_humidity_2m&timezone=auto";

/**
 * Calls Open-Meteo and returns { temperature, humidity, timestamp }.
 */
async function fetchWeather() {
  const { data } = await axios.get(URL, { timeout: 10000 });

  if (!data.current) {
    throw new Error("Unexpected response from Open-Meteo");
  }

  return {
    temperature: data.current.temperature_2m,
    humidity: data.current.relative_humidity_2m,
    timestamp: new Date(),
  };
}

module.exports = fetchWeather;
