import SQLite from 'react-native-sqlite-storage';

// Setup Promise mode untuk SQLite
SQLite.enablePromise(true);

const database_name = 'PayRelayHub.db';
const database_version = '1.0';
const database_displayname = 'Pay Relay Hub SQLite Database';
const database_size = 200000; // Ukuran estimasi dalam bytes

let db: SQLite.SQLiteDatabase | null = null;

export const getDBConnection = async () => {
  if (db) {
    return db;
  }
  db = await SQLite.openDatabase(
    database_name,
    database_version,
    database_displayname,
    database_size
  );
  return db;
};

export const createTable = async (db: SQLite.SQLiteDatabase) => {
  // Sesuai skema pada PRD
  const query = `
    CREATE TABLE IF NOT EXISTS logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      package_name TEXT,
      title TEXT,
      body TEXT,
      webhook_url TEXT,
      http_status INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `;
  await db.executeSql(query);
};

export const initDB = async () => {
  try {
    const db = await getDBConnection();
    await createTable(db);
    console.log('Database logs berhasil diinisialisasi.');
  } catch (error) {
    console.error('Error saat inisialisasi database:', error);
  }
};
