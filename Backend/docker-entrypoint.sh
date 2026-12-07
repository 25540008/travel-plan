#!/bin/sh
set -e
# Tạo/cập nhật bảng rồi mới chạy server
node node_modules/prisma/build/index.js migrate deploy
if [ "$SEED_ON_START" = "true" ]; then
  node prisma/seed.js
fi
exec node src/server.js
