import dotenv from 'dotenv';
dotenv.config();

export const config = {
  port: process.env.PORT || 9876,
  nodeEnv: process.env.NODE_ENV || 'development',

  cors: {
    allowedOrigins: process.env.ALLOWED_ORIGINS
      ? process.env.ALLOWED_ORIGINS.split(',')
      : ['*']
  },

  session: {
    timeoutMs: parseInt(process.env.SESSION_TIMEOUT_MS || '3600000'), // 1 hour
    maxSessions: parseInt(process.env.MAX_SESSIONS || '1000')
  },

  security: {
    maxConnectionsPerIp: parseInt(process.env.MAX_CONNECTIONS_PER_IP || '10'),
    rateLimitWindowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '60000'),
    rateLimitMaxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100')
  }
};
