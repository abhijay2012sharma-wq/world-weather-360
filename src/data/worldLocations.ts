import type { CountryInfo, GeoLocation, IndianStateInfo } from '../types/weather';

/**
 * Curated global city coordinates for map zoom-level clustering.
 * Every temperature shown for these locations is fetched live from Open-Meteo API.
 */
export const GLOBAL_CITIES: GeoLocation[] = [
  // Major global zoom markers (well-spaced to prevent overlap)
  { id: 'in-delhi', name: 'New Delhi', country: 'India', countryCode: 'IN', admin1: 'Delhi', latitude: 28.6139, longitude: 77.209, isMajor: true, isRegional: true },
  { id: 'in-mumbai', name: 'Mumbai', country: 'India', countryCode: 'IN', admin1: 'Maharashtra', latitude: 19.076, longitude: 72.8777, isMajor: true, isRegional: true },
  { id: 'gb-london', name: 'London', country: 'United Kingdom', countryCode: 'GB', admin1: 'England', latitude: 51.5072, longitude: -0.1276, isMajor: true, isRegional: true },
  { id: 'us-nyc', name: 'New York', country: 'United States', countryCode: 'US', admin1: 'New York', latitude: 40.7128, longitude: -74.006, isMajor: true, isRegional: true },
  { id: 'jp-tokyo', name: 'Tokyo', country: 'Japan', countryCode: 'JP', admin1: 'Tokyo', latitude: 35.6762, longitude: 139.6503, isMajor: true, isRegional: true },
  { id: 'au-sydney', name: 'Sydney', country: 'Australia', countryCode: 'AU', admin1: 'New South Wales', latitude: -33.8688, longitude: 151.2093, isMajor: true, isRegional: true },
  { id: 'ae-dubai', name: 'Dubai', country: 'United Arab Emirates', countryCode: 'AE', admin1: 'Dubai', latitude: 25.2048, longitude: 55.2708, isMajor: true, isRegional: true },
  { id: 'sg-singapore', name: 'Singapore', country: 'Singapore', countryCode: 'SG', latitude: 1.3521, longitude: 103.8198, isMajor: true, isRegional: true },
  { id: 'br-sao-paulo', name: 'São Paulo', country: 'Brazil', countryCode: 'BR', admin1: 'São Paulo', latitude: -23.5505, longitude: -46.6333, isMajor: true, isRegional: true },
  { id: 'za-cape-town', name: 'Cape Town', country: 'South Africa', countryCode: 'ZA', admin1: 'Western Cape', latitude: -33.9249, longitude: 18.4241, isMajor: true, isRegional: true },
  { id: 'eg-cairo', name: 'Cairo', country: 'Egypt', countryCode: 'EG', latitude: 30.0444, longitude: 31.2357, isMajor: true, isRegional: true },
  { id: 'ru-moscow', name: 'Moscow', country: 'Russia', countryCode: 'RU', latitude: 55.7558, longitude: 37.6173, isMajor: true, isRegional: true },
  { id: 'us-la', name: 'Los Angeles', country: 'United States', countryCode: 'US', admin1: 'California', latitude: 34.0522, longitude: -118.2437, isMajor: true, isRegional: true },
  { id: 'ca-toronto', name: 'Toronto', country: 'Canada', countryCode: 'CA', admin1: 'Ontario', latitude: 43.6532, longitude: -79.3832, isMajor: true, isRegional: true },
  { id: 'fr-paris', name: 'Paris', country: 'France', countryCode: 'FR', admin1: 'Île-de-France', latitude: 48.8566, longitude: 2.3522, isMajor: true, isRegional: true },
  { id: 'cn-beijing', name: 'Beijing', country: 'China', countryCode: 'CN', latitude: 39.9042, longitude: 116.4074, isMajor: true, isRegional: true },
  { id: 'ar-buenos-aires', name: 'Buenos Aires', country: 'Argentina', countryCode: 'AR', latitude: -34.6037, longitude: -58.3816, isMajor: true, isRegional: true },
  { id: 'ng-lagos', name: 'Lagos', country: 'Nigeria', countryCode: 'NG', latitude: 6.5244, longitude: 3.3792, isMajor: true, isRegional: true },
  { id: 'mx-cdmx', name: 'Mexico City', country: 'Mexico', countryCode: 'MX', latitude: 19.4326, longitude: -99.1332, isMajor: true, isRegional: true },
  { id: 'ke-nairobi', name: 'Nairobi', country: 'Kenya', countryCode: 'KE', latitude: -1.2921, longitude: 36.8219, isMajor: true, isRegional: true },

  // Regional zoom markers
  { id: 'in-bengaluru', name: 'Bengaluru', country: 'India', countryCode: 'IN', admin1: 'Karnataka', latitude: 12.9716, longitude: 77.5946, isRegional: true },
  { id: 'in-chennai', name: 'Chennai', country: 'India', countryCode: 'IN', admin1: 'Tamil Nadu', latitude: 13.0827, longitude: 80.2707, isRegional: true },
  { id: 'in-kolkata', name: 'Kolkata', country: 'India', countryCode: 'IN', admin1: 'West Bengal', latitude: 22.5726, longitude: 88.3639, isRegional: true },
  { id: 'in-hyderabad', name: 'Hyderabad', country: 'India', countryCode: 'IN', admin1: 'Telangana', latitude: 17.385, longitude: 78.4867, isRegional: true },
  { id: 'in-ahmedabad', name: 'Ahmedabad', country: 'India', countryCode: 'IN', admin1: 'Gujarat', latitude: 23.0225, longitude: 72.5714, isRegional: true },
  { id: 'in-jaipur', name: 'Jaipur', country: 'India', countryCode: 'IN', admin1: 'Rajasthan', latitude: 26.9124, longitude: 75.7873, isRegional: true },
  { id: 'in-bhopal', name: 'Bhopal', country: 'India', countryCode: 'IN', admin1: 'Madhya Pradesh', latitude: 23.2599, longitude: 77.4126, isRegional: true },
  { id: 'in-indore', name: 'Indore', country: 'India', countryCode: 'IN', admin1: 'Madhya Pradesh', latitude: 22.7196, longitude: 75.8577, isRegional: true },
  { id: 'in-lucknow', name: 'Lucknow', country: 'India', countryCode: 'IN', admin1: 'Uttar Pradesh', latitude: 26.8467, longitude: 80.9462, isRegional: true },
  { id: 'in-pune', name: 'Pune', country: 'India', countryCode: 'IN', admin1: 'Maharashtra', latitude: 18.5204, longitude: 73.8567, isRegional: true },
  { id: 'in-guwahati', name: 'Guwahati', country: 'India', countryCode: 'IN', admin1: 'Assam', latitude: 26.1445, longitude: 91.7362, isRegional: true },
  { id: 'in-srinagar', name: 'Srinagar', country: 'India', countryCode: 'IN', admin1: 'Jammu and Kashmir', latitude: 34.0837, longitude: 74.7973, isRegional: true },
  { id: 'in-kochi', name: 'Kochi', country: 'India', countryCode: 'IN', admin1: 'Kerala', latitude: 9.9312, longitude: 76.2673, isRegional: true },
  { id: 'de-berlin', name: 'Berlin', country: 'Germany', countryCode: 'DE', latitude: 52.52, longitude: 13.405, isRegional: true },
  { id: 'it-rome', name: 'Rome', country: 'Italy', countryCode: 'IT', latitude: 41.9028, longitude: 12.4964, isRegional: true },
  { id: 'es-madrid', name: 'Madrid', country: 'Spain', countryCode: 'ES', latitude: 40.4168, longitude: -3.7038, isRegional: true },
  { id: 'tr-istanbul', name: 'Istanbul', country: 'Turkey', countryCode: 'TR', latitude: 41.0082, longitude: 28.9784, isRegional: true },
  { id: 'sa-riyadh', name: 'Riyadh', country: 'Saudi Arabia', countryCode: 'SA', latitude: 24.7136, longitude: 46.6753, isRegional: true },
  { id: 'kr-seoul', name: 'Seoul', country: 'South Korea', countryCode: 'KR', latitude: 37.5665, longitude: 126.978, isRegional: true },
  { id: 'cn-shanghai', name: 'Shanghai', country: 'China', countryCode: 'CN', latitude: 31.2304, longitude: 121.4737, isRegional: true },
  { id: 'th-bangkok', name: 'Bangkok', country: 'Thailand', countryCode: 'TH', latitude: 13.7563, longitude: 100.5018, isRegional: true },
  { id: 'id-jakarta', name: 'Jakarta', country: 'Indonesia', countryCode: 'ID', latitude: -6.2088, longitude: 106.8456, isRegional: true },
  { id: 'au-melbourne', name: 'Melbourne', country: 'Australia', countryCode: 'AU', latitude: -37.8136, longitude: 144.9631, isRegional: true },
  { id: 'us-chicago', name: 'Chicago', country: 'United States', countryCode: 'US', admin1: 'Illinois', latitude: 41.8781, longitude: -87.6298, isRegional: true },
  { id: 'us-miami', name: 'Miami', country: 'United States', countryCode: 'US', admin1: 'Florida', latitude: 25.7617, longitude: -80.1918, isRegional: true },
  { id: 'us-seattle', name: 'Seattle', country: 'United States', countryCode: 'US', admin1: 'Washington', latitude: 47.6062, longitude: -122.3321, isRegional: true },
  { id: 'ca-vancouver', name: 'Vancouver', country: 'Canada', countryCode: 'CA', admin1: 'British Columbia', latitude: 49.2827, longitude: -123.1207, isRegional: true },
  { id: 'is-reykjavik', name: 'Reykjavík', country: 'Iceland', countryCode: 'IS', latitude: 64.1466, longitude: -21.9426, isRegional: true },
  { id: 'no-oslo', name: 'Oslo', country: 'Norway', countryCode: 'NO', latitude: 59.9139, longitude: 10.7522, isRegional: true },
  { id: 'br-rio', name: 'Rio de Janeiro', country: 'Brazil', countryCode: 'BR', latitude: -22.9068, longitude: -43.1729, isRegional: true },
];

export const COUNTRIES: CountryInfo[] = [
  {
    code: 'IN', name: 'India', flag: '🇮🇳', capital: 'New Delhi', region: 'South Asia',
    latitude: 22.5937, longitude: 78.9629, zoom: 5, numericId: '356',
    cities: [
      { id: 'in-delhi', name: 'New Delhi', country: 'India', countryCode: 'IN', admin1: 'Delhi', latitude: 28.6139, longitude: 77.209 },
      { id: 'in-mumbai', name: 'Mumbai', country: 'India', countryCode: 'IN', admin1: 'Maharashtra', latitude: 19.076, longitude: 72.8777 },
      { id: 'in-bengaluru', name: 'Bengaluru', country: 'India', countryCode: 'IN', admin1: 'Karnataka', latitude: 12.9716, longitude: 77.5946 },
      { id: 'in-chennai', name: 'Chennai', country: 'India', countryCode: 'IN', admin1: 'Tamil Nadu', latitude: 13.0827, longitude: 80.2707 },
      { id: 'in-kolkata', name: 'Kolkata', country: 'India', countryCode: 'IN', admin1: 'West Bengal', latitude: 22.5726, longitude: 88.3639 },
      { id: 'in-hyderabad', name: 'Hyderabad', country: 'India', countryCode: 'IN', admin1: 'Telangana', latitude: 17.385, longitude: 78.4867 },
    ],
  },
  {
    code: 'US', name: 'United States', flag: '🇺🇸', capital: 'Washington, D.C.', region: 'North America',
    latitude: 39.8283, longitude: -98.5795, zoom: 4, numericId: '840',
    cities: [
      { id: 'us-nyc', name: 'New York', country: 'United States', countryCode: 'US', admin1: 'New York', latitude: 40.7128, longitude: -74.006 },
      { id: 'us-la', name: 'Los Angeles', country: 'United States', countryCode: 'US', admin1: 'California', latitude: 34.0522, longitude: -118.2437 },
      { id: 'us-chicago', name: 'Chicago', country: 'United States', countryCode: 'US', admin1: 'Illinois', latitude: 41.8781, longitude: -87.6298 },
      { id: 'us-miami', name: 'Miami', country: 'United States', countryCode: 'US', admin1: 'Florida', latitude: 25.7617, longitude: -80.1918 },
      { id: 'us-seattle', name: 'Seattle', country: 'United States', countryCode: 'US', admin1: 'Washington', latitude: 47.6062, longitude: -122.3321 },
      { id: 'us-denver', name: 'Denver', country: 'United States', countryCode: 'US', admin1: 'Colorado', latitude: 39.7392, longitude: -104.9903 },
    ],
  },
  {
    code: 'GB', name: 'United Kingdom', flag: '🇬🇧', capital: 'London', region: 'Europe',
    latitude: 54.0, longitude: -2.5, zoom: 6, numericId: '826',
    cities: [
      { id: 'gb-london', name: 'London', country: 'United Kingdom', countryCode: 'GB', latitude: 51.5072, longitude: -0.1276 },
      { id: 'gb-manchester', name: 'Manchester', country: 'United Kingdom', countryCode: 'GB', latitude: 53.4808, longitude: -2.2426 },
      { id: 'gb-edinburgh', name: 'Edinburgh', country: 'United Kingdom', countryCode: 'GB', latitude: 55.9533, longitude: -3.1883 },
      { id: 'gb-belfast', name: 'Belfast', country: 'United Kingdom', countryCode: 'GB', latitude: 54.5973, longitude: -5.9301 },
    ],
  },
  {
    code: 'JP', name: 'Japan', flag: '🇯🇵', capital: 'Tokyo', region: 'East Asia',
    latitude: 36.2048, longitude: 138.2529, zoom: 5, numericId: '392',
    cities: [
      { id: 'jp-tokyo', name: 'Tokyo', country: 'Japan', countryCode: 'JP', latitude: 35.6762, longitude: 139.6503 },
      { id: 'jp-osaka', name: 'Osaka', country: 'Japan', countryCode: 'JP', latitude: 34.6937, longitude: 135.5023 },
      { id: 'jp-sapporo', name: 'Sapporo', country: 'Japan', countryCode: 'JP', latitude: 43.0618, longitude: 141.3545 },
      { id: 'jp-fukuoka', name: 'Fukuoka', country: 'Japan', countryCode: 'JP', latitude: 33.5902, longitude: 130.4017 },
    ],
  },
  {
    code: 'AU', name: 'Australia', flag: '🇦🇺', capital: 'Canberra', region: 'Oceania',
    latitude: -25.2744, longitude: 133.7751, zoom: 4, numericId: '036',
    cities: [
      { id: 'au-sydney', name: 'Sydney', country: 'Australia', countryCode: 'AU', latitude: -33.8688, longitude: 151.2093 },
      { id: 'au-melbourne', name: 'Melbourne', country: 'Australia', countryCode: 'AU', latitude: -37.8136, longitude: 144.9631 },
      { id: 'au-brisbane', name: 'Brisbane', country: 'Australia', countryCode: 'AU', latitude: -27.4705, longitude: 153.026 },
      { id: 'au-perth', name: 'Perth', country: 'Australia', countryCode: 'AU', latitude: -31.9505, longitude: 115.8605 },
    ],
  },
  {
    code: 'DE', name: 'Germany', flag: '🇩🇪', capital: 'Berlin', region: 'Europe',
    latitude: 51.1657, longitude: 10.4515, zoom: 6, numericId: '276',
    cities: [
      { id: 'de-berlin', name: 'Berlin', country: 'Germany', countryCode: 'DE', latitude: 52.52, longitude: 13.405 },
      { id: 'de-munich', name: 'Munich', country: 'Germany', countryCode: 'DE', latitude: 48.1351, longitude: 11.582 },
      { id: 'de-hamburg', name: 'Hamburg', country: 'Germany', countryCode: 'DE', latitude: 53.5511, longitude: 9.9937 },
      { id: 'de-frankfurt', name: 'Frankfurt', country: 'Germany', countryCode: 'DE', latitude: 50.1109, longitude: 8.6821 },
    ],
  },
  {
    code: 'FR', name: 'France', flag: '🇫🇷', capital: 'Paris', region: 'Europe',
    latitude: 46.2276, longitude: 2.2137, zoom: 6, numericId: '250',
    cities: [
      { id: 'fr-paris', name: 'Paris', country: 'France', countryCode: 'FR', latitude: 48.8566, longitude: 2.3522 },
      { id: 'fr-lyon', name: 'Lyon', country: 'France', countryCode: 'FR', latitude: 45.764, longitude: 4.8357 },
      { id: 'fr-marseille', name: 'Marseille', country: 'France', countryCode: 'FR', latitude: 43.2965, longitude: 5.3698 },
      { id: 'fr-bordeaux', name: 'Bordeaux', country: 'France', countryCode: 'FR', latitude: 44.8378, longitude: -0.5792 },
    ],
  },
  {
    code: 'BR', name: 'Brazil', flag: '🇧🇷', capital: 'Brasília', region: 'South America',
    latitude: -14.235, longitude: -51.9253, zoom: 4, numericId: '076',
    cities: [
      { id: 'br-sao-paulo', name: 'São Paulo', country: 'Brazil', countryCode: 'BR', latitude: -23.5505, longitude: -46.6333 },
      { id: 'br-rio', name: 'Rio de Janeiro', country: 'Brazil', countryCode: 'BR', latitude: -22.9068, longitude: -43.1729 },
      { id: 'br-brasilia', name: 'Brasília', country: 'Brazil', countryCode: 'BR', latitude: -15.7975, longitude: -47.8919 },
      { id: 'br-manaus', name: 'Manaus', country: 'Brazil', countryCode: 'BR', latitude: -3.119, longitude: -60.0217 },
    ],
  },
  {
    code: 'CA', name: 'Canada', flag: '🇨🇦', capital: 'Ottawa', region: 'North America',
    latitude: 56.1304, longitude: -106.3468, zoom: 4, numericId: '124',
    cities: [
      { id: 'ca-toronto', name: 'Toronto', country: 'Canada', countryCode: 'CA', latitude: 43.6532, longitude: -79.3832 },
      { id: 'ca-vancouver', name: 'Vancouver', country: 'Canada', countryCode: 'CA', latitude: 49.2827, longitude: -123.1207 },
      { id: 'ca-montreal', name: 'Montreal', country: 'Canada', countryCode: 'CA', latitude: 45.5017, longitude: -73.5673 },
      { id: 'ca-calgary', name: 'Calgary', country: 'Canada', countryCode: 'CA', latitude: 51.0447, longitude: -114.0719 },
    ],
  },
  {
    code: 'AE', name: 'United Arab Emirates', flag: '🇦🇪', capital: 'Abu Dhabi', region: 'Middle East',
    latitude: 24.4539, longitude: 54.3773, zoom: 7, numericId: '784',
    cities: [
      { id: 'ae-dubai', name: 'Dubai', country: 'United Arab Emirates', countryCode: 'AE', latitude: 25.2048, longitude: 55.2708 },
      { id: 'ae-abudhabi', name: 'Abu Dhabi', country: 'United Arab Emirates', countryCode: 'AE', latitude: 24.4539, longitude: 54.3773 },
      { id: 'ae-sharjah', name: 'Sharjah', country: 'United Arab Emirates', countryCode: 'AE', latitude: 25.3463, longitude: 55.4209 },
    ],
  },
  {
    code: 'CN', name: 'China', flag: '🇨🇳', capital: 'Beijing', region: 'East Asia',
    latitude: 35.8617, longitude: 104.1954, zoom: 4, numericId: '156',
    cities: [
      { id: 'cn-beijing', name: 'Beijing', country: 'China', countryCode: 'CN', latitude: 39.9042, longitude: 116.4074 },
      { id: 'cn-shanghai', name: 'Shanghai', country: 'China', countryCode: 'CN', latitude: 31.2304, longitude: 121.4737 },
      { id: 'cn-guangzhou', name: 'Guangzhou', country: 'China', countryCode: 'CN', latitude: 23.1291, longitude: 113.2644 },
      { id: 'cn-chengdu', name: 'Chengdu', country: 'China', countryCode: 'CN', latitude: 30.5728, longitude: 104.0668 },
    ],
  },
  {
    code: 'ZA', name: 'South Africa', flag: '🇿🇦', capital: 'Pretoria', region: 'Africa',
    latitude: -30.5595, longitude: 22.9375, zoom: 5, numericId: '710',
    cities: [
      { id: 'za-cape-town', name: 'Cape Town', country: 'South Africa', countryCode: 'ZA', latitude: -33.9249, longitude: 18.4241 },
      { id: 'za-joburg', name: 'Johannesburg', country: 'South Africa', countryCode: 'ZA', latitude: -26.2041, longitude: 28.0473 },
      { id: 'za-durban', name: 'Durban', country: 'South Africa', countryCode: 'ZA', latitude: -29.8587, longitude: 31.0218 },
    ],
  },
];

const mkInCity = (id: string, name: string, state: string, lat: number, lon: number): GeoLocation => ({
  id: `in-${id}`,
  name,
  country: 'India',
  countryCode: 'IN',
  admin1: state,
  latitude: lat,
  longitude: lon,
});

/**
 * Complete directory of ALL 28 Indian States and 8 Union Territories
 * with real geographical coordinates for capitals and major cities.
 */
export const INDIA_STATES_AND_UTS: IndianStateInfo[] = [
  // 28 States
  {
    code: 'AP', name: 'Andhra Pradesh', type: 'State', capital: 'Amaravati', region: 'South',
    latitude: 15.9129, longitude: 79.74, zoom: 7,
    cities: [
      mkInCity('amaravati', 'Amaravati', 'Andhra Pradesh', 16.5131, 80.5165),
      mkInCity('visakhapatnam', 'Visakhapatnam', 'Andhra Pradesh', 17.6868, 83.2185),
      mkInCity('vijayawada', 'Vijayawada', 'Andhra Pradesh', 16.5062, 80.648),
      mkInCity('tirupati', 'Tirupati', 'Andhra Pradesh', 13.6288, 79.4192),
    ],
  },
  {
    code: 'AR', name: 'Arunachal Pradesh', type: 'State', capital: 'Itanagar', region: 'North-East',
    latitude: 28.218, longitude: 94.7278, zoom: 7,
    cities: [
      mkInCity('itanagar', 'Itanagar', 'Arunachal Pradesh', 27.0844, 93.6053),
      mkInCity('tawang', 'Tawang', 'Arunachal Pradesh', 27.586, 91.8594),
      mkInCity('pasighat', 'Pasighat', 'Arunachal Pradesh', 28.066, 95.326),
    ],
  },
  {
    code: 'AS', name: 'Assam', type: 'State', capital: 'Dispur', region: 'North-East',
    latitude: 26.2006, longitude: 92.9376, zoom: 7,
    cities: [
      mkInCity('guwahati', 'Guwahati', 'Assam', 26.1445, 91.7362),
      mkInCity('dibrugarh', 'Dibrugarh', 'Assam', 27.4728, 94.912),
      mkInCity('silchar', 'Silchar', 'Assam', 24.8333, 92.7789),
    ],
  },
  {
    code: 'BR', name: 'Bihar', type: 'State', capital: 'Patna', region: 'East',
    latitude: 25.0961, longitude: 85.3131, zoom: 7,
    cities: [
      mkInCity('patna', 'Patna', 'Bihar', 25.5941, 85.1376),
      mkInCity('gaya', 'Gaya', 'Bihar', 24.7914, 85.0002),
      mkInCity('muzaffarpur', 'Muzaffarpur', 'Bihar', 26.1209, 85.3647),
      mkInCity('bhagalpur', 'Bhagalpur', 'Bihar', 25.2425, 86.9842),
    ],
  },
  {
    code: 'CG', name: 'Chhattisgarh', type: 'State', capital: 'Raipur', region: 'Central',
    latitude: 21.2787, longitude: 81.8661, zoom: 7,
    cities: [
      mkInCity('raipur', 'Raipur', 'Chhattisgarh', 21.2514, 81.6296),
      mkInCity('bilaspur', 'Bilaspur', 'Chhattisgarh', 22.0797, 82.1409),
      mkInCity('jagdalpur', 'Jagdalpur', 'Chhattisgarh', 19.0748, 82.0085),
    ],
  },
  {
    code: 'GA', name: 'Goa', type: 'State', capital: 'Panaji', region: 'West',
    latitude: 15.2993, longitude: 74.124, zoom: 9,
    cities: [
      mkInCity('panaji', 'Panaji', 'Goa', 15.4909, 73.8278),
      mkInCity('margao', 'Margao', 'Goa', 15.2832, 73.9862),
      mkInCity('vasco', 'Vasco da Gama', 'Goa', 15.3982, 73.8113),
    ],
  },
  {
    code: 'GJ', name: 'Gujarat', type: 'State', capital: 'Gandhinagar', region: 'West',
    latitude: 22.2587, longitude: 71.1924, zoom: 7,
    cities: [
      mkInCity('ahmedabad', 'Ahmedabad', 'Gujarat', 23.0225, 72.5714),
      mkInCity('gandhinagar', 'Gandhinagar', 'Gujarat', 23.2156, 72.6369),
      mkInCity('surat', 'Surat', 'Gujarat', 21.1702, 72.8311),
      mkInCity('rajkot', 'Rajkot', 'Gujarat', 22.3039, 70.8022),
      mkInCity('vadodara', 'Vadodara', 'Gujarat', 22.3072, 73.1812),
    ],
  },
  {
    code: 'HR', name: 'Haryana', type: 'State', capital: 'Chandigarh', region: 'North',
    latitude: 29.0588, longitude: 76.0856, zoom: 7,
    cities: [
      mkInCity('gurugram', 'Gurugram', 'Haryana', 28.4595, 77.0266),
      mkInCity('faridabad', 'Faridabad', 'Haryana', 28.4089, 77.3178),
      mkInCity('hisar', 'Hisar', 'Haryana', 29.1492, 75.7217),
      mkInCity('ambala', 'Ambala', 'Haryana', 30.3782, 76.7767),
    ],
  },
  {
    code: 'HP', name: 'Himachal Pradesh', type: 'State', capital: 'Shimla', region: 'North',
    latitude: 31.1048, longitude: 77.1734, zoom: 7,
    cities: [
      mkInCity('shimla', 'Shimla', 'Himachal Pradesh', 31.1048, 77.1734),
      mkInCity('dharamshala', 'Dharamshala', 'Himachal Pradesh', 32.219, 76.3234),
      mkInCity('manali', 'Manali', 'Himachal Pradesh', 32.2432, 77.1892),
    ],
  },
  {
    code: 'JH', name: 'Jharkhand', type: 'State', capital: 'Ranchi', region: 'East',
    latitude: 23.6102, longitude: 85.2799, zoom: 7,
    cities: [
      mkInCity('ranchi', 'Ranchi', 'Jharkhand', 23.3441, 85.3096),
      mkInCity('jamshedpur', 'Jamshedpur', 'Jharkhand', 22.8046, 86.2029),
      mkInCity('dhanbad', 'Dhanbad', 'Jharkhand', 23.7957, 86.4304),
    ],
  },
  {
    code: 'KA', name: 'Karnataka', type: 'State', capital: 'Bengaluru', region: 'South',
    latitude: 15.3173, longitude: 75.7139, zoom: 7,
    cities: [
      mkInCity('bengaluru', 'Bengaluru', 'Karnataka', 12.9716, 77.5946),
      mkInCity('mysuru', 'Mysuru', 'Karnataka', 12.2958, 76.6394),
      mkInCity('mangaluru', 'Mangaluru', 'Karnataka', 12.9141, 74.856),
      mkInCity('hubballi', 'Hubballi', 'Karnataka', 15.3647, 75.124),
    ],
  },
  {
    code: 'KL', name: 'Kerala', type: 'State', capital: 'Thiruvananthapuram', region: 'South',
    latitude: 10.8505, longitude: 76.2711, zoom: 7,
    cities: [
      mkInCity('trivandrum', 'Thiruvananthapuram', 'Kerala', 8.5241, 76.9366),
      mkInCity('kochi', 'Kochi', 'Kerala', 9.9312, 76.2673),
      mkInCity('kozhikode', 'Kozhikode', 'Kerala', 11.2588, 75.7804),
      mkInCity('thrissur', 'Thrissur', 'Kerala', 10.5276, 76.2144),
    ],
  },
  {
    code: 'MP', name: 'Madhya Pradesh', type: 'State', capital: 'Bhopal', region: 'Central',
    latitude: 22.9734, longitude: 78.6569, zoom: 7,
    cities: [
      mkInCity('bhopal', 'Bhopal', 'Madhya Pradesh', 23.2599, 77.4126),
      mkInCity('indore', 'Indore', 'Madhya Pradesh', 22.7196, 75.8577),
      mkInCity('jabalpur', 'Jabalpur', 'Madhya Pradesh', 23.1815, 79.9864),
      mkInCity('gwalior', 'Gwalior', 'Madhya Pradesh', 26.2183, 78.1828),
      mkInCity('ujjain', 'Ujjain', 'Madhya Pradesh', 23.1765, 75.7885),
    ],
  },
  {
    code: 'MH', name: 'Maharashtra', type: 'State', capital: 'Mumbai', region: 'West',
    latitude: 19.7515, longitude: 75.7139, zoom: 7,
    cities: [
      mkInCity('mumbai', 'Mumbai', 'Maharashtra', 19.076, 72.8777),
      mkInCity('pune', 'Pune', 'Maharashtra', 18.5204, 73.8567),
      mkInCity('nagpur', 'Nagpur', 'Maharashtra', 21.1458, 79.0882),
      mkInCity('nashik', 'Nashik', 'Maharashtra', 19.9975, 73.7898),
      mkInCity('aurangabad', 'Chhatrapati Sambhajinagar', 'Maharashtra', 19.8762, 75.3433),
    ],
  },
  {
    code: 'MN', name: 'Manipur', type: 'State', capital: 'Imphal', region: 'North-East',
    latitude: 24.6637, longitude: 93.9063, zoom: 8,
    cities: [
      mkInCity('imphal', 'Imphal', 'Manipur', 24.817, 93.9368),
      mkInCity('churachandpur', 'Churachandpur', 'Manipur', 24.3333, 93.6833),
    ],
  },
  {
    code: 'ML', name: 'Meghalaya', type: 'State', capital: 'Shillong', region: 'North-East',
    latitude: 25.467, longitude: 91.3662, zoom: 8,
    cities: [
      mkInCity('shillong', 'Shillong', 'Meghalaya', 25.5788, 91.8933),
      mkInCity('cherrapunji', 'Cherrapunji', 'Meghalaya', 25.27, 91.7323),
      mkInCity('tura', 'Tura', 'Meghalaya', 25.5141, 90.2032),
    ],
  },
  {
    code: 'MZ', name: 'Mizoram', type: 'State', capital: 'Aizawl', region: 'North-East',
    latitude: 23.1645, longitude: 92.9376, zoom: 8,
    cities: [
      mkInCity('aizawl', 'Aizawl', 'Mizoram', 23.7271, 92.7176),
      mkInCity('lunglei', 'Lunglei', 'Mizoram', 22.8879, 92.7478),
    ],
  },
  {
    code: 'NL', name: 'Nagaland', type: 'State', capital: 'Kohima', region: 'North-East',
    latitude: 26.1584, longitude: 94.5624, zoom: 8,
    cities: [
      mkInCity('kohima', 'Kohima', 'Nagaland', 25.6751, 94.1086),
      mkInCity('dimapur', 'Dimapur', 'Nagaland', 25.9091, 93.7266),
    ],
  },
  {
    code: 'OD', name: 'Odisha', type: 'State', capital: 'Bhubaneswar', region: 'East',
    latitude: 20.9517, longitude: 85.0985, zoom: 7,
    cities: [
      mkInCity('bhubaneswar', 'Bhubaneswar', 'Odisha', 20.2961, 85.8245),
      mkInCity('cuttack', 'Cuttack', 'Odisha', 20.4625, 85.8828),
      mkInCity('puri', 'Puri', 'Odisha', 19.8135, 85.8312),
      mkInCity('rourkela', 'Rourkela', 'Odisha', 22.2604, 84.8536),
    ],
  },
  {
    code: 'PB', name: 'Punjab', type: 'State', capital: 'Chandigarh', region: 'North',
    latitude: 31.1471, longitude: 75.3412, zoom: 7,
    cities: [
      mkInCity('amritsar', 'Amritsar', 'Punjab', 31.634, 74.8723),
      mkInCity('ludhiana', 'Ludhiana', 'Punjab', 30.901, 75.8573),
      mkInCity('jalandhar', 'Jalandhar', 'Punjab', 31.326, 75.5762),
      mkInCity('patiala', 'Patiala', 'Punjab', 30.3398, 76.3869),
    ],
  },
  {
    code: 'RJ', name: 'Rajasthan', type: 'State', capital: 'Jaipur', region: 'West',
    latitude: 27.0238, longitude: 74.2179, zoom: 7,
    cities: [
      mkInCity('jaipur', 'Jaipur', 'Rajasthan', 26.9124, 75.7873),
      mkInCity('jodhpur', 'Jodhpur', 'Rajasthan', 26.2389, 73.0243),
      mkInCity('udaipur', 'Udaipur', 'Rajasthan', 24.5854, 73.7125),
      mkInCity('jaisalmer', 'Jaisalmer', 'Rajasthan', 26.9157, 70.9083),
      mkInCity('kota', 'Kota', 'Rajasthan', 25.2138, 75.8648),
    ],
  },
  {
    code: 'SK', name: 'Sikkim', type: 'State', capital: 'Gangtok', region: 'North-East',
    latitude: 27.533, longitude: 88.5122, zoom: 9,
    cities: [
      mkInCity('gangtok', 'Gangtok', 'Sikkim', 27.3389, 88.6065),
      mkInCity('namchi', 'Namchi', 'Sikkim', 27.1667, 88.35),
    ],
  },
  {
    code: 'TN', name: 'Tamil Nadu', type: 'State', capital: 'Chennai', region: 'South',
    latitude: 11.1271, longitude: 78.6569, zoom: 7,
    cities: [
      mkInCity('chennai', 'Chennai', 'Tamil Nadu', 13.0827, 80.2707),
      mkInCity('coimbatore', 'Coimbatore', 'Tamil Nadu', 11.0168, 76.9558),
      mkInCity('madurai', 'Madurai', 'Tamil Nadu', 9.9252, 78.1198),
      mkInCity('trichy', 'Tiruchirappalli', 'Tamil Nadu', 10.7905, 78.7047),
    ],
  },
  {
    code: 'TS', name: 'Telangana', type: 'State', capital: 'Hyderabad', region: 'South',
    latitude: 18.1124, longitude: 79.0193, zoom: 7,
    cities: [
      mkInCity('hyderabad', 'Hyderabad', 'Telangana', 17.385, 78.4867),
      mkInCity('warangal', 'Warangal', 'Telangana', 17.9689, 79.5941),
      mkInCity('nizamabad', 'Nizamabad', 'Telangana', 18.6725, 78.0941),
    ],
  },
  {
    code: 'TR', name: 'Tripura', type: 'State', capital: 'Agartala', region: 'North-East',
    latitude: 23.9408, longitude: 91.9882, zoom: 8,
    cities: [
      mkInCity('agartala', 'Agartala', 'Tripura', 23.8315, 91.2868),
      mkInCity('udaipur-tr', 'Udaipur', 'Tripura', 23.5333, 91.4833),
    ],
  },
  {
    code: 'UP', name: 'Uttar Pradesh', type: 'State', capital: 'Lucknow', region: 'North',
    latitude: 26.8467, longitude: 80.9462, zoom: 7,
    cities: [
      mkInCity('lucknow', 'Lucknow', 'Uttar Pradesh', 26.8467, 80.9462),
      mkInCity('varanasi', 'Varanasi', 'Uttar Pradesh', 25.3176, 82.9739),
      mkInCity('agra', 'Agra', 'Uttar Pradesh', 27.1767, 78.0081),
      mkInCity('kanpur', 'Kanpur', 'Uttar Pradesh', 26.4499, 80.3319),
      mkInCity('noida', 'Noida', 'Uttar Pradesh', 28.5355, 77.391),
    ],
  },
  {
    code: 'UK', name: 'Uttarakhand', type: 'State', capital: 'Dehradun', region: 'North',
    latitude: 30.0668, longitude: 79.0193, zoom: 8,
    cities: [
      mkInCity('dehradun', 'Dehradun', 'Uttarakhand', 30.3165, 78.0322),
      mkInCity('nainital', 'Nainital', 'Uttarakhand', 29.3919, 79.4542),
      mkInCity('haridwar', 'Haridwar', 'Uttarakhand', 29.9457, 78.1642),
    ],
  },
  {
    code: 'WB', name: 'West Bengal', type: 'State', capital: 'Kolkata', region: 'East',
    latitude: 22.9868, longitude: 87.855, zoom: 7,
    cities: [
      mkInCity('kolkata', 'Kolkata', 'West Bengal', 22.5726, 88.3639),
      mkInCity('darjeeling', 'Darjeeling', 'West Bengal', 27.041, 88.2663),
      mkInCity('siliguri', 'Siliguri', 'West Bengal', 26.7271, 88.3953),
      mkInCity('asansol', 'Asansol', 'West Bengal', 23.6739, 86.9524),
    ],
  },

  // 8 Union Territories
  {
    code: 'AN', name: 'Andaman and Nicobar Islands', type: 'Union Territory', capital: 'Sri Vijaya Puram (Port Blair)', region: 'Islands',
    latitude: 11.7401, longitude: 92.6586, zoom: 8,
    cities: [
      mkInCity('port-blair', 'Port Blair', 'Andaman and Nicobar Islands', 11.6234, 92.7265),
    ],
  },
  {
    code: 'CH', name: 'Chandigarh', type: 'Union Territory', capital: 'Chandigarh', region: 'North',
    latitude: 30.7333, longitude: 76.7794, zoom: 11,
    cities: [
      mkInCity('chandigarh', 'Chandigarh', 'Chandigarh', 30.7333, 76.7794),
    ],
  },
  {
    code: 'DN', name: 'Dadra & Nagar Haveli and Daman & Diu', type: 'Union Territory', capital: 'Daman', region: 'West',
    latitude: 20.3974, longitude: 72.8328, zoom: 10,
    cities: [
      mkInCity('daman', 'Daman', 'Daman and Diu', 20.3974, 72.8328),
      mkInCity('silvassa', 'Silvassa', 'Dadra and Nagar Haveli', 20.2763, 73.0083),
    ],
  },
  {
    code: 'DL', name: 'Delhi (NCT)', type: 'Union Territory', capital: 'New Delhi', region: 'North',
    latitude: 28.6139, longitude: 77.209, zoom: 10,
    cities: [
      mkInCity('delhi', 'New Delhi', 'Delhi', 28.6139, 77.209),
      mkInCity('dwarka', 'Dwarka', 'Delhi', 28.5921, 77.046),
    ],
  },
  {
    code: 'JK', name: 'Jammu and Kashmir', type: 'Union Territory', capital: 'Srinagar / Jammu', region: 'North',
    latitude: 33.7782, longitude: 76.5762, zoom: 7,
    cities: [
      mkInCity('srinagar', 'Srinagar', 'Jammu and Kashmir', 34.0837, 74.7973),
      mkInCity('jammu', 'Jammu', 'Jammu and Kashmir', 32.7266, 74.857),
      mkInCity('gulmarg', 'Gulmarg', 'Jammu and Kashmir', 34.0484, 74.3805),
    ],
  },
  {
    code: 'LA', name: 'Ladakh', type: 'Union Territory', capital: 'Leh', region: 'North',
    latitude: 34.1526, longitude: 77.5771, zoom: 7,
    cities: [
      mkInCity('leh', 'Leh', 'Ladakh', 34.1526, 77.5771),
      mkInCity('kargil', 'Kargil', 'Ladakh', 34.5539, 76.1349),
    ],
  },
  {
    code: 'LD', name: 'Lakshadweep', type: 'Union Territory', capital: 'Kavaratti', region: 'Islands',
    latitude: 10.5667, longitude: 72.6417, zoom: 9,
    cities: [
      mkInCity('kavaratti', 'Kavaratti', 'Lakshadweep', 10.5667, 72.6417),
    ],
  },
  {
    code: 'PY', name: 'Puducherry', type: 'Union Territory', capital: 'Puducherry', region: 'South',
    latitude: 11.9416, longitude: 79.8083, zoom: 10,
    cities: [
      mkInCity('puducherry', 'Puducherry', 'Puducherry', 11.9416, 79.8083),
      mkInCity('karaikal', 'Karaikal', 'Puducherry', 10.9254, 79.838),
    ],
  },
];

export const DEFAULT_FAVOURITES: GeoLocation[] = [
  { id: 'in-delhi', name: 'New Delhi', country: 'India', countryCode: 'IN', admin1: 'Delhi', latitude: 28.6139, longitude: 77.209, label: 'Home' },
  { id: 'in-mumbai', name: 'Mumbai', country: 'India', countryCode: 'IN', admin1: 'Maharashtra', latitude: 19.076, longitude: 72.8777 },
  { id: 'gb-london', name: 'London', country: 'United Kingdom', countryCode: 'GB', admin1: 'England', latitude: 51.5072, longitude: -0.1276 },
  { id: 'jp-tokyo', name: 'Tokyo', country: 'Japan', countryCode: 'JP', admin1: 'Tokyo', latitude: 35.6762, longitude: 139.6503 },
];
