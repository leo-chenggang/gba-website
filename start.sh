#!/bin/bash
# gba-website 生产启动脚本（pm2 执行）
cd /var/www/gba-website
export PATH=/usr/local/bin:$PATH
exec npx next start -p 3110
