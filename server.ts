import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express from 'express';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: [path.join(ROOT, '.env.local'), path.join(ROOT, '.env')], quiet: true });

const [major, minor] = process.versions.node.split('.').map(Number);
if (major < 22 || (major === 22 && minor < 13)) {
  console.error(`\nNode.js đang dùng là ${process.version}, web cần bản 22.13 trở lên.`);
  console.error('Hãy cài bản LTS mới tại https://nodejs.org, mở lại VS Code rồi chạy lại: npm run dev\n');
  process.exit(1);
}

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.argv.includes('--prod');

async function startServer() {
  // Nạp sau khi đã đọc .env và kiểm tra phiên bản Node.
  const { databaseLabel } = await import('./server/db');
  const { createApp, databaseReady } = await import('./server/app');
  const seeded = await databaseReady();
  const app = createApp();

  if (isProduction) {
    const distDir = path.join(ROOT, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => res.sendFile(path.join(distDir, 'index.html')));
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      root: ROOT,
      server: { middlewareMode: true, hmr: { port: PORT + 20000 }, watch: { ignored: ['**/database/**'] } },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  const database = await databaseLabel();
  const server = app.listen(PORT, () => {
    console.log(`\n  Web:       http://localhost:${PORT}`);
    console.log(`  Database:  ${database}${seeded ? ' (vừa tạo và nạp dữ liệu mẫu)' : ''}`);
    console.log(`  Trợ lý AI: ${process.env.GEMINI_API_KEY ? 'Gemini' : 'chế độ cơ bản (chưa có GEMINI_API_KEY trong file .env)'}\n`);
  });
  server.on('error', (error: NodeJS.ErrnoException) => {
    if (error.code !== 'EADDRINUSE') throw error;
    console.error(`\nCổng ${PORT} đang được chương trình khác dùng. Đổi PORT trong file .env rồi chạy lại.\n`);
    process.exit(1);
  });
}

startServer().catch((error) => {
  console.error('\nKhông khởi động được web:', error.message);
  process.exit(1);
});
