import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'NapsterTec Group',
    short_name: 'NapsterTec',
    icons: [
      {
        src: '/icon.png',
        sizes: '256x256',
        type: 'image/png',
      },
    ],
    theme_color: '#020617',
    background_color: '#020617',
    display: 'standalone',
    start_url: '/',
  };
}
