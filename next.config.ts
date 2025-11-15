import type {NextConfig} from 'next';
import withPWAInit from 'next-pwa';
import runtimeCaching from 'next-pwa/cache';

const withPWA =
  withPWAInit({
    dest: 'public',
    register: true,
    skipWaiting: true,
    runtimeCaching,
    fallbacks: {
      document: '/offline',
    },
    disable: process.env.NODE_ENV === 'development',
  }) ??
  ((config: NextConfig) => config);

const nextConfig: NextConfig = {
  /* config options here */
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  // Increase body size limit for image uploads (base64 can be large)
  experimental: {
    serverActions: {
      bodySizeLimit: '10mb',
    },
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'placehold.co',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'picsum.photos',
        port: '',
        pathname: '/**',
      },
    ],
  },
};

export default withPWA(nextConfig);
