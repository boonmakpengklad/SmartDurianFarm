import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Durian Smart Farm',
    short_name: 'DurianFarm',
    description: 'ระบบจัดการสวนทุเรียนอัจฉริยะ',
    start_url: '/',
    display: 'standalone',
    background_color: '#0f1f17',
    theme_color: '#2d6a4f',
    orientation: 'portrait-primary',
    icons: [
      {
        src: '/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'maskable',
      },
      {
        src: '/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
    categories: ['productivity', 'agriculture'],
  };
}
