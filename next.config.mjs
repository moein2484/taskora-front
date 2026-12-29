const backendUrl = process.env.BACKEND_URL?.trim().replace(/\/+$/, "");

/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    if (!backendUrl) return [];

    // beforeFiles runs before app/api, so the Mock API is bypassed completely.
    // Requests stay same-origin for the browser: cookies work and no CORS setup is needed.
    return {
      beforeFiles: [
        { source: "/api/:path*", destination: `${backendUrl}/api/:path*` },
      ],
    };
  },
};

export default nextConfig;
