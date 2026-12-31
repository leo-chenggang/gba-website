import pino from 'pino'

export const logger = pino({
  level: process.env.LOG_LEVEL || 'info',
  redact: {
    paths: [
      'req.headers.cookie',
      'req.headers.authorization',
      '*.password',
      '*.passwordHash',
      '*.token',
      '*.jwt',
      '*.apiKey',
      '*.secret',
      '*.phone',
      '*.email',
      '*.idCard',
      '*.totpSecretEnc',
    ],
    censor: '[REDACTED]',
  },
  base: { service: 'gba-website' },
  timestamp: pino.stdTimeFunctions.isoTime,
})
