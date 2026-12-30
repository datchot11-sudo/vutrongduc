import { AsyncLocalStorage } from 'node:async_hooks';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mysql, { type PoolConnection, type ResultSetHeader } from 'mysql2/promise';

/**
 * Web chạy với một trong hai loại database, cùng các bảng:
 *  - Trên máy: file SQLite database/benhvien.db (cấu trúc: database/schema.sql).
 *  - Online (Vercel): TiDB Cloud, khi có biến TIDB_HOST (cấu trúc: database/schema.tidb.sql).
 */
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const env = (name: string) => (process.env[name] || '').trim().replace(/^["']|["']$/g, '');

export type SqlValue = string | number | null;
export interface Statement {
  sql: string;
  args: SqlValue[];
}
interface Result {
  rows: Record<string, any>[];
  changes: number;
}
type Execute = (sql: string, args: SqlValue[]) => Promise<Result>;

interface Driver {
  label: string;
  execute: Execute;
  /** Mở một khối lệnh ghi; `work` nhận hàm chạy lệnh nằm trong khối đó. */
  transaction<T>(work: (execute: Execute) => Promise<T>): Promise<T>;
  /** Chạy một loạt lệnh, có lỗi thì hoàn tác hết. */
  batch(statements: Statement[]): Promise<void>;
  /** Tên các cột của một bảng. */
  columns(table: string): Promise<string[]>;
  /** Tên các bảng đang có. */
  tables(): Promise<string[]>;
  schemaFile: string;
  /** Chạy một file SQL gồm nhiều lệnh. */
  script(sql: string): Promise<void>;
}

async function openLocal(): Promise<Driver> {
  const { DatabaseSync } = await import('node:sqlite');
  const file = localDbFile();
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec('PRAGMA foreign_keys = ON');
  db.exec('PRAGMA busy_timeout = 5000');

  const execute: Execute = async (sql, args) => {
    const statement = db.prepare(sql);
    if (statement.columns().length > 0) return { rows: statement.all(...args), changes: 0 };
    return { rows: [], changes: Number(statement.run(...args).changes) };
  };
  // Cả server dùng chung một kết nối, nên lệnh khác phải đợi khối đang chạy xong.
  let queue: Promise<unknown> = Promise.resolve();
  const inTurn = <T>(work: () => Promise<T>): Promise<T> => {
    const result = queue.then(work);
    queue = result.catch(() => undefined);
    return result;
  };
  const transaction: Driver['transaction'] = (work) =>
    inTurn(async () => {
      db.exec('BEGIN IMMEDIATE');
      try {
        const result = await work(execute);
        db.exec('COMMIT');
        return result;
      } catch (error) {
        db.exec('ROLLBACK');
        throw error;
      }
    });
  return {
    label: path.relative(ROOT, file),
    execute: (sql, args) => inTurn(() => execute(sql, args)),
    transaction,
    batch: (statements) =>
      transaction(async (run) => {
        for (const { sql, args } of statements) await run(sql, args);
      }),
    // Đọc thẳng, không xếp hàng: có thể được gọi khi đang ở trong một khối lệnh.
    columns: async (table) => db.prepare(`PRAGMA table_info(${table})`).all().map((c) => String(c.name)),
    tables: async () => db.prepare("SELECT name FROM sqlite_master WHERE type = 'table'").all().map((t) => String(t.name)),
    schemaFile: 'database/schema.sql',
    script: (sql) => inTurn(async () => db.exec(sql)),
  };
}

const DEFAULT_ONLINE_DATABASE = 'benhvien_thuynguyen';
const CONNECTION_LOST = /PROTOCOL_CONNECTION_LOST|ECONNRESET|EPIPE|closed state/;
/** Lỗi do nhiều người ghi cùng lúc: deadlock, xung đột ghi, cấu trúc bảng vừa đổi. */
const WRITE_CONFLICT = new Set([1213, 8002, 8022, 8028, 9007]);

async function openOnline(): Promise<Driver> {
  const name = env('TIDB_DATABASE') || DEFAULT_ONLINE_DATABASE;
  if (!/^\w+$/.test(name)) throw new HttpError(503, 'TIDB_DATABASE chỉ được gồm chữ không dấu, số và dấu gạch dưới.');
  const host = env('TIDB_HOST');
  const isLocalHost = host === '127.0.0.1' || host === 'localhost';
  const server = {
    host,
    port: Number(env('TIDB_PORT')) || 4000,
    user: env('TIDB_USER'),
    password: env('TIDB_PASSWORD'),
    connectTimeout: 15_000,
    // TiDB Cloud bắt buộc kết nối mã hóa.
    ssl: isLocalHost ? undefined : { minVersion: 'TLSv1.2', rejectUnauthorized: true },
  };
  // Web có database riêng, không dùng chung với các web khác trong cùng cluster.
  const setup = await mysql.createConnection(server);
  try {
    await setup.query(`CREATE DATABASE IF NOT EXISTS \`${name}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_bin`);
  } finally {
    await setup.end();
  }
  const pool = mysql.createPool({
    ...server,
    database: name,
    charset: 'utf8mb4_bin',
    connectionLimit: 8,
    maxIdle: 2,
    idleTimeout: 30_000,
    enableKeepAlive: true,
  });

  const runOn =
    (target: Pick<PoolConnection, 'query'>): Execute =>
    async (sql, args) => {
      // SQLite có sẵn cột ẩn rowid để giữ thứ tự thêm vào; bên TiDB là cột row_seq.
      const [result] = await target.query(sql.replace(/\browid\b/g, 'row_seq'), args);
      if (Array.isArray(result)) return { rows: result as Result['rows'], changes: 0 };
      return { rows: [], changes: (result as ResultSetHeader).affectedRows };
    };
  const runOnPool = runOn(pool as unknown as PoolConnection);
  const execute: Execute = async (sql, args) => {
    try {
      return await runOnPool(sql, args);
    } catch (error: any) {
      // Kết nối để lâu bị ngắt: lệnh nào chạy lại không gây hại thì chạy lại một lần.
      if (!CONNECTION_LOST.test(`${error?.code} ${error?.message}`) || !/^\s*(SELECT|SHOW|REPLACE)\b/i.test(sql)) throw error;
      return runOnPool(sql, args);
    }
  };

  const transaction: Driver['transaction'] = async (work) => {
    for (let attempt = 1; ; attempt++) {
      let connection: PoolConnection | undefined;
      let started = false;
      try {
        connection = await pool.getConnection();
        await connection.query('SET TRANSACTION ISOLATION LEVEL READ COMMITTED');
        await connection.query('BEGIN PESSIMISTIC');
        started = true;
        const result = await work(runOn(connection));
        await connection.query('COMMIT');
        connection.release();
        return result;
      } catch (error: any) {
        await connection?.query('ROLLBACK').then(
          () => connection!.release(),
          () => connection!.destroy()
        );
        const lostBeforeStart = !started && CONNECTION_LOST.test(`${error?.code} ${error?.message}`);
        if (attempt >= 5 || !(lostBeforeStart || WRITE_CONFLICT.has(error?.errno))) throw error;
        await new Promise((resolve) => setTimeout(resolve, 50 * attempt + Math.random() * 100));
      }
    }
  };

  return {
    label: `TiDB Cloud, database ${name}`,
    execute,
    // Khóa một dòng cố định để các khối ghi chạy lần lượt, nhờ vậy không nhận quá số chỗ của ca khám.
    transaction: (work) =>
      transaction(async (run) => {
        await run("SELECT `value` FROM settings WHERE `key` = 'write_lock' FOR UPDATE", []);
        return work(run);
      }),
    batch: (statements) =>
      transaction(async (run) => {
        for (const { sql, args } of statements) await run(sql, args);
      }),
    columns: async (table) =>
      (await execute(`SHOW COLUMNS FROM ${table}`, [])).rows.map((c) => String(c.Field)).filter((c) => c !== 'row_seq'),
    tables: async () => (await execute('SHOW TABLES', [])).rows.map((row) => String(Object.values(row)[0])),
    schemaFile: 'database/schema.tidb.sql',
    async script(sql) {
      const statements = sql.replace(/^\s*--.*$/gm, '').split(/;\s*$/m);
      for (const statement of statements) if (statement.trim()) await execute(statement, []);
    },
  };
}

export const isOnline = () => env('TIDB_HOST') !== '';
export const localDbFile = () => path.resolve(ROOT, process.env.DB_FILE || 'database/benhvien.db');

export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

let driver: Promise<Driver> | undefined;
function database(): Promise<Driver> {
  driver ??= (async () => {
    if (isOnline()) return openOnline();
    if (process.env.VERCEL) {
      // Ổ đĩa trên Vercel không giữ được file database.
      throw new HttpError(
        503,
        'Web chưa kết nối database online. Hãy thêm TIDB_HOST, TIDB_USER và TIDB_PASSWORD trong Vercel > Settings > Environment Variables rồi Redeploy.'
      );
    }
    return openLocal();
  })().catch((error) => {
    // Lần gọi sau thử kết nối lại.
    driver = undefined;
    throw error;
  });
  return driver;
}
export const databaseLabel = async () => (await database()).label;

/** Trong transaction() thì mọi lệnh tự đi vào khối đang mở. */
const currentTransaction = new AsyncLocalStorage<Execute>();
async function execute(sql: string, args: SqlValue[]): Promise<Result> {
  // Giá trị gửi từ trình duyệt phải là chữ hoặc số, không nhận đối tượng lồng nhau.
  if (args.some((arg) => arg !== null && typeof arg !== 'string' && typeof arg !== 'number')) {
    throw new HttpError(400, 'Dữ liệu gửi lên không hợp lệ.');
  }
  const inside = currentTransaction.getStore();
  return inside ? inside(sql, args) : (await database()).execute(sql, args);
}

/** Các bảng của web bệnh viện, bảng con đứng trước bảng cha. */
const OUR_TABLES = [
  'prescription_items', 'bookings', 'schedules', 'sessions', 'accounts', 'doctors',
  'departments', 'medicines', 'test_results', 'news', 'settings',
];

/** Không bao giờ ghi vào database đang chứa dữ liệu của web khác. */
async function assertOwnDatabase(): Promise<void> {
  const foreign = (await (await database()).tables()).filter((name) => !OUR_TABLES.includes(name) && !name.startsWith('sqlite_'));
  if (foreign.length > 0) {
    throw new HttpError(
      503,
      `Database "${env('TIDB_DATABASE')}" đang chứa dữ liệu của web khác (bảng ${foreign.slice(0, 3).join(', ')}). Hãy đặt TIDB_DATABASE là ${DEFAULT_ONLINE_DATABASE} rồi Redeploy.`
    );
  }
}

/** Tạo các bảng còn thiếu theo file trong thư mục database/. */
export async function createTables(): Promise<void> {
  await assertOwnDatabase();
  const { schemaFile, script } = await database();
  const file = [ROOT, process.cwd()].map((dir) => path.join(dir, schemaFile)).find((f) => fs.existsSync(f));
  if (!file) throw new Error(`Không tìm thấy ${schemaFile}.`);
  await script(fs.readFileSync(file, 'utf8'));
}

/** Xóa mọi bảng của web bệnh viện. */
export async function dropTables(): Promise<void> {
  await assertOwnDatabase();
  await (await database()).script(OUR_TABLES.map((name) => `DROP TABLE IF EXISTS ${name};`).join('\n'));
}

export type Row = Record<string, any>;

/** Các cột lưu dạng JSON (danh sách, đối tượng lồng nhau). */
const JSON_COLUMNS = new Set([
  'highlights',
  'rooms',
  'current_schedule',
  'parameters',
  'imaging_report',
  'gallery_images',
  'exam_images',
]);

export type TableName =
  | 'departments'
  | 'doctors'
  | 'accounts'
  | 'schedules'
  | 'bookings'
  | 'medicines'
  | 'prescription_items'
  | 'test_results'
  | 'news';

const PRIMARY_KEY: Partial<Record<TableName, string>> = { test_results: 'patient_id' };
const columnCache = new Map<TableName, string[]>();

async function columnsOf(table: TableName): Promise<string[]> {
  let columns = columnCache.get(table);
  if (!columns) {
    columns = await (await database()).columns(table);
    columnCache.set(table, columns);
  }
  return columns;
}

const toSnake = (key: string) => key.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`);
const toCamel = (key: string) => key.replace(/_([a-z])/g, (_, c: string) => c.toUpperCase());

/** Đổi object của giao diện (camelCase) thành các cột database; bỏ qua trường lạ. */
async function toColumns(table: TableName, data: Row): Promise<Record<string, SqlValue>> {
  const allowed = new Set(await columnsOf(table));
  const result: Record<string, SqlValue> = {};
  for (const [key, value] of Object.entries(data)) {
    const column = toSnake(key);
    if (value === undefined || !allowed.has(column)) continue;
    if (value === null) result[column] = null;
    else if (JSON_COLUMNS.has(column)) result[column] = JSON.stringify(value);
    else if (typeof value === 'string' || typeof value === 'number') result[column] = value;
    else throw new HttpError(400, `Trường "${key}" không hợp lệ.`);
  }
  return result;
}

export function fromRow<T = Row>(row: Row): T {
  const result: Row = {};
  for (const [column, value] of Object.entries(row)) {
    if (value === null || column === 'row_seq') continue;
    result[toCamel(column)] = JSON_COLUMNS.has(column) ? JSON.parse(value) : value;
  }
  return result as T;
}

export async function all<T = Row>(sql: string, ...params: SqlValue[]): Promise<T[]> {
  return (await execute(sql, params)).rows.map((row) => fromRow<T>(row));
}

export async function get<T = Row>(sql: string, ...params: SqlValue[]): Promise<T | undefined> {
  return (await all<T>(sql, ...params))[0];
}

export async function run(sql: string, ...params: SqlValue[]): Promise<number> {
  return (await execute(sql, params)).changes;
}

export async function insert(table: TableName, data: Row): Promise<void> {
  await insertMany(table, [data]);
}

const ROWS_PER_INSERT = 50;

/** Cột chữ dài: TiDB không cho đặt giá trị mặc định trong cấu trúc bảng nên điền ở đây. */
const TEXT_DEFAULTS: Partial<Record<TableName, Row>> = {
  departments: { description: '', highlights: [], imageUrl: '', rooms: [] },
  doctors: { imageUrl: '', currentSchedule: [] },
  test_results: { parameters: [], conclusion: '', doctorNote: '' },
  news: { summary: '', content: '', imageUrl: '', galleryImages: [] },
};

/** `key` và `usage` là từ khóa trong SQL nên tên cột luôn đặt trong dấu nháy ngược. */
const quoted = (names: string) => names.replace(/\w+/g, '`$&`');

/** Tạo lệnh INSERT nhiều dòng; dòng thiếu cột nào thì cột đó nhận giá trị mặc định. */
export async function insertStatements(table: TableName, items: Row[]): Promise<Statement[]> {
  const statements: Statement[] = [];
  const defaults = await toColumns(table, TEXT_DEFAULTS[table] || {});
  let names = '';
  let rows: SqlValue[][] = [];
  const flush = () => {
    if (rows.length === 0) return;
    const marks = `(${rows[0].map(() => '?').join(', ')})`;
    statements.push({ sql: `INSERT INTO ${table} (${quoted(names)}) VALUES ${rows.map(() => marks).join(', ')}`, args: rows.flat() });
    rows = [];
  };
  for (const item of items) {
    const columns = { ...defaults, ...(await toColumns(table, item)) };
    const itemNames = Object.keys(columns).join(', ');
    // Khác bộ cột thì mở lệnh mới, thứ tự các dòng vẫn giữ nguyên.
    if (itemNames !== names || rows.length >= ROWS_PER_INSERT) flush();
    names = itemNames;
    rows.push(Object.values(columns));
  }
  flush();
  return statements;
}

export async function insertMany(table: TableName, items: Row[]): Promise<void> {
  for (const { sql, args } of await insertStatements(table, items)) await execute(sql, args);
}

export async function runBatch(statements: Statement[]): Promise<void> {
  await (await database()).batch(statements);
}

export async function update(table: TableName, id: string, data: Row): Promise<void> {
  const pk = PRIMARY_KEY[table] || 'id';
  const columns = await toColumns(table, data);
  delete columns[pk];
  const names = Object.keys(columns);
  if (names.length === 0) return;
  const changes = await run(
    `UPDATE ${table} SET ${names.map((n) => `\`${n}\` = ?`).join(', ')} WHERE ${pk} = ?`,
    ...Object.values(columns),
    id
  );
  if (changes === 0) throw new HttpError(404, 'Không tìm thấy dữ liệu cần cập nhật.');
}

/** Dữ liệu phụ thuộc cần dọn khi xóa một dòng. */
const DEPENDENTS: Partial<Record<TableName, string[]>> = {
  accounts: ['DELETE FROM sessions WHERE account_id = ?', 'UPDATE bookings SET patient_account_id = NULL WHERE patient_account_id = ?'],
  doctors: [
    'UPDATE bookings SET schedule_id = NULL WHERE schedule_id IN (SELECT id FROM schedules WHERE doctor_id = ?)',
    'DELETE FROM schedules WHERE doctor_id = ?',
  ],
  schedules: ['UPDATE bookings SET schedule_id = NULL WHERE schedule_id = ?'],
  bookings: ['DELETE FROM prescription_items WHERE booking_id = ?'],
};

export function remove(table: TableName, id: string): Promise<void> {
  return transaction(async () => {
    for (const sql of DEPENDENTS[table] || []) await run(sql, id);
    await run(`DELETE FROM ${table} WHERE id = ?`, id);
  });
}

/** Chạy nhiều lệnh như một khối: có lỗi ở giữa thì hoàn tác toàn bộ. */
export async function transaction<T>(work: () => Promise<T>): Promise<T> {
  if (currentTransaction.getStore()) return work();
  return (await database()).transaction((inside) => currentTransaction.run(inside, work));
}

export async function getSettings(): Promise<Row> {
  const { rows } = await execute('SELECT `key`, `value` FROM settings', []);
  return Object.fromEntries(rows.map((row) => [row.key, JSON.parse(String(row.value))]));
}

export async function getSetting<T>(key: string): Promise<T | undefined> {
  const { rows } = await execute('SELECT `value` FROM settings WHERE `key` = ?', [key]);
  return rows[0] && (JSON.parse(String(rows[0].value)) as T);
}

export async function setSetting(key: string, value: unknown): Promise<void> {
  await run(
    'REPLACE INTO settings (`key`, `value`) VALUES (?, ?)',
    key,
    JSON.stringify(value)
  );
}
