/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
     serverActions:{},//true, // required for Clerk
     serverComponentsExternalPackages: ['pdf-parse', 'pdfjs-dist'],
  },
};

module.exports = nextConfig;
