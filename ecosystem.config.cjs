module.exports = {
  apps: [
    {
      name: 'gba-website',
      cwd: '/var/www/gba-website',
      script: 'node_modules/next/dist/bin/next',
      args: 'start -p 3110 -H 127.0.0.1',
      instances: 1, // SQLite 单写实例安全
      exec_mode: 'fork',
      max_memory_restart: '900M',
      env: {
        NODE_ENV: 'production',
        PORT: '3110',
      },
      error_file: '/var/log/pm2/gba-website-error.log',
      out_file: '/var/log/pm2/gba-website-out.log',
      merge_logs: true,
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      kill_timeout: 10000,
    },
  ],
}
