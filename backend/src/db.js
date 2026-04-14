import sql from "mssql";

/**
 * Configuración de conexión a SQL Server (variables desde .env).
 * No contiene lógica de negocio; solo pool de conexión reutilizable.
 */
const config = {
  server: process.env.SQL_SERVER ?? "localhost",
  port: process.env.SQL_PORT ? Number(process.env.SQL_PORT) : 1433,
  database: process.env.SQL_DATABASE ?? "",
  user: process.env.SQL_USER ?? "",
  password: process.env.SQL_PASSWORD ?? "",
  options: {
    encrypt: process.env.SQL_ENCRYPT !== "false",
    trustServerCertificate: process.env.SQL_TRUST_CERT === "true",
  },
};

let poolPromise = null;

function hasSqlConfig() {
  return Boolean(process.env.SQL_SERVER?.trim() && process.env.SQL_DATABASE?.trim());
}

function escapeSqlIdentifier(name) {
  return name.replace(/]/g, "]]");
}

/** Crea la base de datos si no existe (requiere permisos del usuario SQL). */
async function ensureDatabaseExists() {
  if (!hasSqlConfig()) return;

  const dbName = process.env.SQL_DATABASE.trim();
  const masterConfig = {
    ...config,
    database: "master",
  };

  const pool = await new sql.ConnectionPool(masterConfig).connect();
  try {
    const escaped = escapeSqlIdentifier(dbName);
    await pool.request().query(`
      IF DB_ID(N'${dbName.replace(/'/g, "''")}') IS NULL
      BEGIN
        CREATE DATABASE [${escaped}]
      END
    `);
  } finally {
    await pool.close();
  }
}

/** Devuelve el pool de conexiones (lazy). */
export async function getPool() {
  if (!poolPromise) {
    await ensureDatabaseExists();
    poolPromise = sql.connect(config);
  }
  return poolPromise;
}

/** Cierra el pool (útil en tests o shutdown). */
export async function closePool() {
  if (poolPromise) {
    const pool = await poolPromise;
    await pool.close();
    poolPromise = null;
  }
}
