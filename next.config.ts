/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'scontent.fblr1-4.fna.fbcdn.net',
      },
      {
        protocol: 'https',
        hostname: '*.fbcdn.net',
      },
      {
        protocol: 'https',
        hostname: 'graph.facebook.com',
      },
      {
        protocol: 'https',
        hostname: 'scontent-*.fna.fbcdn.net',
      },
      {
        protocol: 'https',
        hostname: 'scontent.*.fna.fbcdn.net',
      },
      {
        protocol: 'https',
        hostname: '*.cdninstagram.com',
      },
      {
        protocol: 'https',
        hostname: 'instagram.*.fbcdn.net',
      },
      // Catch-all for Facebook CDN subdomains
      {
        protocol: 'https',
        hostname: '**.fbcdn.net',
      },
    ],
    // Alternative: Use domains (deprecated but still works)
    domains: [
      'scontent.fblr1-4.fna.fbcdn.net',
      'graph.facebook.com',
      'cdninstagram.com',
    ],
    unoptimized: true,
  },
  // Enable experimental features if needed
  experimental: {
    // Add any experimental features here
  },
};

export default nextConfig;
