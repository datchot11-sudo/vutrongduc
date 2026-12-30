// Xóa database hiện tại và nạp lại dữ liệu mẫu: npm run db:reset (nhớ tắt web trước).
// Database online cần xác nhận thêm: npm run db:reset -- --online
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
dotenv.config({ path: [path.join(ROOT, '.env.local'), path.join(ROOT, '.env')], quiet: true });
const { databaseLabel, dropTables, isOnline, localDbFile } = await import('./db.js');

if (isOnline()) {
  if (!process.argv.includes('--online')) {
    console.error('File .env đang trỏ tới database online. Nếu chắc chắn muốn xóa hết dữ liệu online, chạy: npm run db:reset -- --online');
    process.exit(1);
  }
  await dropTables();
} else {
  try {
    fs.rmSync(localDbFile(), { force: true });
  } catch {
    console.error('Không xóa được database vì web đang chạy. Hãy bấm Ctrl + C ở cửa sổ chạy web rồi thử lại.');
    process.exit(1);
  }
}
const { prepareDatabase } = await import('./seed.js');
await prepareDatabase();
console.log('Đã tạo lại database với dữ liệu mẫu:', await databaseLabel());
// Kết nối online còn mở sẽ giữ chương trình chạy mãi nên chủ động thoát.
process.exit(0);
