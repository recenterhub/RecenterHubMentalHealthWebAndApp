import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const { dependencies } = require('./package.json')
const packageAliases = Object.fromEntries(
  Object.entries(dependencies)
    .filter(([, version]) => version.startsWith('npm:'))
    .map(([alias, version]) => [version.slice(4), alias]),
)

const publicAwsKeys = [
  'VITE_AWS_REGION',
  'VITE_AWS_USER_POOL_ID',
  'VITE_AWS_USER_POOL_WEB_CLIENT_ID',
  'VITE_AWS_IDENTITY_POOL_ID',
  'VITE_AWS_S3_BUCKET',
  'VITE_AWS_S3_REGION',
  'VITE_AWS_API_GATEWAY_URL',
  'VITE_AWS_CLOUDFRONT_DOMAIN',
]

/** @type {import('next').NextConfig} */
const nextConfig = {
  webpack(config, { webpack }) {
    Object.assign(config.resolve.alias, packageAliases)
    const publicAwsEnvironment = Object.fromEntries(
      publicAwsKeys.map((key) => [key, process.env[key] ?? '']),
    )
    config.plugins.push(new webpack.DefinePlugin({
      'import.meta.env': JSON.stringify(publicAwsEnvironment),
    }))
    return config
  },
}

export default nextConfig
