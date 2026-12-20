const axios = require("axios");

// Algiers coordinates
const LATITUDE = 36.75;
const LONGITUDE = 3.06;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Main source: Open-Meteo
async function fromOpenMeteo() {
  const { data } = await axios.get("https://api.open-meteo.com/v1/forecast", {
    params: {
      latitude: LATITUDE,
      longitude: LONGITUDE,
      current: "temperature_2m,relative_humidity_2m",
      timezone: "auto",
    },
    headers: { "User-Agent": "iot-weather-student-project" },
    timeout: 10000,
  });

  if (!data.current) {
    throw new Error("Unexpected response from Open-Meteo");
  }

  return {
    temperature: data.current.temperature_2m,
    humidity: data.current.relative_humidity_2m,
    timestamp: new Date(),
  };
}

// Backup source: MET Norway (used only if Open-Meteo keeps failing)
async function fromMetNorway() {
  const { data } = await axios.get(
    "https://api.met.no/weatherapi/locationforecast/2.0/compact",
    {
      params: { lat: LATITUDE, lon: LONGITUDE },
      headers: { "User-Agent": "iot-weather-student-project/1.0" },
      timeout: 10000,
    }
  );

  const details = data.properties.timeseries[0].data.instant.details;

  return {
    temperature: details.air_temperature,
    humidity: details.relative_humidity,
    timestamp: new Date(),
  };
}

/**
 * Returns { temperature, humidity, timestamp }.
 * Tries Open-Meteo up to 3 times (the free API sometimes answers 429 to
 * shared cloud servers), then falls back to MET Norway.
 */
async function fetchWeather() {
  const delays = [0, 1500, 4000];
  let lastError;

  for (const delay of delays) {
    if (delay) await sleep(delay);
    try {
      return await fromOpenMeteo();
    } catch (err) {
      lastError = err;
      console.warn("Open-Meteo attempt failed:", err.message);
    }
  }

  try {
    console.warn("Using backup weather source (MET Norway)");
    return await fromMetNorway();
  } catch (err) {
    throw new Error(
      `All weather sources failed (${lastError.message}; ${err.message})`
    );
  }
}

module.exports = fetchWeather;
