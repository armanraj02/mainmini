import { AlertTriangle, Droplets, Thermometer, Wind } from 'lucide-react';

export const anomalyAlerts = [
  {
    id: 1,
    icon: Thermometer,
    title: 'High-Temperature Anomaly',
    location: 'North Atlantic',
    description: 'Sea surface temperature is 3°C above average, potentially impacting marine ecosystems.',
    level: 'High',
    levelColor: 'text-red-500',
  },
  {
    id: 2,
    icon: Droplets,
    title: 'Salinity Drop',
    location: 'Arctic Ocean',
    description: 'Unusual freshwater influx detected; salinity levels have dropped by 5 psu.',
    level: 'Medium',
    levelColor: 'text-yellow-500',
  },
  {
    id: 3,
    icon: Wind,
    title: 'Unusual Current Pattern',
    location: 'Pacific Equatorial Undercurrent',
    description: 'Current direction has shifted by 15 degrees, affecting nutrient distribution.',
    level: 'Medium',
    levelColor: 'text-yellow-500',
  },
  {
    id: 4,
    icon: AlertTriangle,
    title: 'Low Oxygen Zone',
    location: 'Gulf of Mexico',
    description: 'The hypoxic zone has expanded by 10% in the last 24 hours. Action recommended.',
    level: 'Critical',
    levelColor: 'text-red-700',
  },
];

export const mapMarkers = [
  {
    id: 'argo1',
    position: { lat: 34.0522, lng: -118.2437 },
    title: 'ARGO Float #7890',
    info: 'Temp: 15.2°C, Salinity: 34.5 psu',
  },
  {
    id: 'argo2',
    position: { lat: 40.7128, lng: -74.0060 },
    title: 'ARGO Float #7891',
    info: 'Temp: 12.8°C, Salinity: 33.1 psu',
  },
  {
    id: 'argo3',
    position: { lat: -33.8688, lng: 151.2093 },
    title: 'ARGO Float #7892',
    info: 'Temp: 22.1°C, Salinity: 35.6 psu',
  },
  {
    id: 'argo4',
    position: { lat: 51.5074, lng: -0.1278 },
    title: 'ARGO Float #7893',
    info: 'Temp: 9.5°C, Salinity: 35.0 psu',
  },
  {
    id: 'japan_current',
    position: { lat: 35.6895, lng: 139.6917 },
    title: 'Kuroshio Current Monitor',
    info: 'Velocity: 2.1 m/s',
  },
  {
    id: 'gulf_stream',
    position: { lat: 25.7617, lng: -80.1918 },
    title: 'Gulf Stream Sensor',
    info: 'Velocity: 2.5 m/s',
  },
  {
    id: 'indian_argo',
    position: { lat: 17.25, lng: 78.47 },
    title: 'Indian Argo Project',
    info: 'Operated by INCOIS, monitoring the Indian Ocean.',
    link: 'https://incois.gov.in/OON/index.jsp'
  }
];
