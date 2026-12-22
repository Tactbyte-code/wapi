module.exports = {
  apps: [
    {
      name: 'wapi-backend',
      cwd: '/var/www/wapi-backend',
      script: 'server.js',
      env: { NODE_ENV: 'production', PORT: 5000 },
    },
    {
      name: 'wapi-frontend',
      cwd: '/var/www/wapi-frontend',
      script: 'node_modules/next/dist/bin/next',
      args: 'start -p 3000',
      env: { NODE_ENV: 'production', PORT: 3000 },
    },
    {
      name: 'wapi-admin',
      cwd: '/var/www/wapi-admin',
      script: 'node_modules/next/dist/bin/next',
      args: 'start -p 3001',
      env: { NODE_ENV: 'production', PORT: 3001 },
    },
  ],
};
