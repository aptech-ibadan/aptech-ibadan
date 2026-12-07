/** @type {import('next').NextConfig} */
const nextConfig = {
  // The Locked-In Ember campaign page was removed; send old shared links to current offers.
  async redirects() {
    return [{ source: "/locked-in-ember", destination: "/offers", permanent: true }];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "unsplash.com",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "res-console.cloudinary.com",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "images.pexels.com",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "static.vecteezy.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "images.pexels.com",
        pathname: "/**",
      },
    ],
  },
  experimental: {
    optimizePackageImports: ["lucide-react", "react-icons", "framer-motion"],
    serverComponentsExternalPackages: [
      "mongoose",
      "bcryptjs",
      "jsonwebtoken",
      "sharp",
    ],
  },
  webpack: (config, { dev }) => {
    // Allow importing video assets (e.g. `import v from "@/assets/first-edit.mp4"`)
    // so Next.js emits them as static assets and the import resolves to a public
    // URL instead of failing to parse the binary file.
    config.module.rules.push({
      test: /\.(mp4|webm|ogg|ogv|mov)$/i,
      type: "asset/resource",
      generator: {
        filename: "static/media/[name].[hash][ext]",
      },
    });

    if (dev) {
      config.watchOptions = {
        poll: 1000,
        aggregateTimeout: 300,
        ignored: [
          "**/node_modules/**",
          "**/.git/**",
          "**/public/**",
          "**/public/**/*.mov",
          "**/public/**/*.mp4",
          "**/public/**/*.MOV",
          "**/public/**/*.HEIC",
          "**/public/**/*.heic",
          "**/public/**/*.pptx",
          "**/public/**/*.bin",
          "**/public/**/Arena_*",
          "**/public/**/Screenshot*",
          "**/assets/aptech*.jpeg",
          "**/assets/APTECHLOGO.png",
          "**/assets/home-pageBg.png",
          "**/assets/**/*.MOV",
          "**/assets/**/*.mov",
        ],
      };
    }
    return config;
  },
};

export default nextConfig;
