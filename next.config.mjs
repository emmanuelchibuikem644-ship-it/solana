/** @type {import('next').NextConfig} */
const nextConfig = {
  reactCompiler: true,
  
  // Proxy requests to Django backend during development to avoid CORS issues
  async rewrites() {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'
    return {
      beforeFiles: [
        {
          source: '/api/:path*',
          destination: `${apiUrl}/:path*`,
        },
      ],
    }
  },
};

export default nextConfig;
