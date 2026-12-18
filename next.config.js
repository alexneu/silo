/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    domains: ["dice-media.imgix.net", "lh3.googleusercontent.com"]
  },
  async redirects() {
    return [
      {
        source: '/sign-up',
        destination: '/',
        permanent: false,
      },
      {
        source: '/community',
        destination: '/open-decks',
        permanent: false,
      },
      {
        source: '/comedy-and-community',
        destination: '/open-decks',
        permanent: false,
      },
    ]
  },
}

module.exports = nextConfig
