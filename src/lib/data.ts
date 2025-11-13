import { AlertTriangle, Droplets, Thermometer, Wind, Sprout, Bug } from 'lucide-react';

export const anomalyAlerts = [
  {
    id: 1,
    icon: Thermometer,
    title: 'Temperature Alert',
    location: 'Field A - Wheat',
    description: 'Soil temperature is 5°C above optimal range for current growth stage. Consider adjusting irrigation.',
    level: 'High',
    levelColor: 'text-red-500',
  },
  {
    id: 2,
    icon: Droplets,
    title: 'Low Soil Moisture',
    location: 'Field B - Corn',
    description: 'Soil moisture levels have dropped below 40%. Irrigation recommended within 24 hours.',
    level: 'Medium',
    levelColor: 'text-yellow-500',
  },
  {
    id: 3,
    icon: Bug,
    title: 'Pest Activity Detected',
    location: 'Field C - Tomato',
    description: 'Increased pest activity detected. Consider applying organic pest control measures.',
    level: 'Medium',
    levelColor: 'text-yellow-500',
  },
  {
    id: 4,
    icon: AlertTriangle,
    title: 'Disease Outbreak',
    location: 'Field D - Potato',
    description: 'Early blight symptoms detected. Immediate treatment required to prevent spread.',
    level: 'Critical',
    levelColor: 'text-red-700',
  },
];

export const mapMarkers = [
  {
    id: 'field1',
    position: { lat: 34.0522, lng: -118.2437 },
    title: 'Field A - Wheat',
    info: 'Crop: Wheat | Soil pH: 6.8 | Yield: 4.2 tons/ha',
  },
  {
    id: 'field2',
    position: { lat: 40.7128, lng: -74.0060 },
    title: 'Field B - Corn',
    info: 'Crop: Corn | Soil pH: 6.5 | Yield: 8.5 tons/ha',
  },
  {
    id: 'field3',
    position: { lat: -33.8688, lng: 151.2093 },
    title: 'Field C - Tomato',
    info: 'Crop: Tomato | Soil pH: 6.2 | Yield: 12.3 tons/ha',
  },
  {
    id: 'field4',
    position: { lat: 51.5074, lng: -0.1278 },
    title: 'Field D - Potato',
    info: 'Crop: Potato | Soil pH: 5.8 | Yield: 25.6 tons/ha',
  },
  {
    id: 'field5',
    position: { lat: 35.6895, lng: 139.6917 },
    title: 'Field E - Rice',
    info: 'Crop: Rice | Soil pH: 6.0 | Yield: 5.8 tons/ha',
  },
  {
    id: 'field6',
    position: { lat: 25.7617, lng: -80.1918 },
    title: 'Field F - Soybean',
    info: 'Crop: Soybean | Soil pH: 6.5 | Yield: 3.2 tons/ha',
  },
  {
    id: 'field7',
    position: { lat: 17.25, lng: 78.47 },
    title: 'Field G - Cotton',
    info: 'Crop: Cotton | Soil pH: 7.0 | Yield: 2.8 tons/ha',
  }
];
