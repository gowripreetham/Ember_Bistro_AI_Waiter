const { getDefaultConfig } = require('expo/metro-config')
const { withNativeWind } = require('nativewind/metro')
const { createProxyMiddleware } = require('http-proxy-middleware')

const config = getDefaultConfig(__dirname)

// Proxy /chat to the backend so cellular + Expo tunnel only need one connection.
const chatProxy = createProxyMiddleware({
  target: 'http://127.0.0.1:3000',
  changeOrigin: true
})

config.server = {
  ...config.server,
  enhanceMiddleware: (middleware) => {
    return (req, res, next) => {
      const path = req.url?.split('?')[0] || ''
      if (path === '/chat') {
        return chatProxy(req, res, next)
      }
      return middleware(req, res, next)
    }
  }
}

module.exports = withNativeWind(config, { input: './global.css' })
