module.exports = {
  apps: [
    {
      name: "walrus-nft-web",
      script: "npm",
      args: "start",
      cwd: "/opt/walrus-nft-analysis",
      env: {
        NODE_ENV: "production",
        PORT: 3000,
      },
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: "1G",
      error_file: "./logs/web-error.log",
      out_file: "./logs/web-out.log",
      log_file: "./logs/web-combined.log",
      time: true,
      // 健康检查
      health_check_grace_period: 3000,
      // 重启策略
      min_uptime: "10s",
      max_restarts: 10,
    },
    {
      name: "walrus-nft-polling",
      script: "dist/scripts/scripts/nft-polling.js",
      cwd: "/opt/walrus-nft-analysis",
      env: {
        NODE_ENV: "production",
      },
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: "512M",
      error_file: "./logs/polling-error.log",
      out_file: "./logs/polling-out.log",
      log_file: "./logs/polling-combined.log",
      time: true,
      // 健康检查
      health_check_grace_period: 3000,
      // 重启策略
      min_uptime: "10s",
      max_restarts: 10,
      // 轮询间隔配置
      cron_restart: "0 */6 * * *", // 每6小时重启一次轮询服务
      restart_delay: 5000,
    },
  ],

  // 部署配置
  deploy: {
    production: {
      user: "walrus-app",
      host: "your-server-ip",
      ref: "origin/main",
      repo: "your-git-repo-url",
      path: "/opt/walrus-nft-analysis",
      "pre-deploy-local": "",
      "post-deploy":
        "npm install && npm run build && pm2 reload ecosystem.config.js --env production",
      "pre-setup": "",
    },
  },
};
