import sql from "mssql";
import { getPool } from "./db.js";

const TABLE = "CertificateAudit";

function sqlEnabled() {
  return Boolean(process.env.SQL_DATABASE?.trim());
}

/** Crea la tabla de auditoría si no existe. Solo se usa cuando SQL está configurado. */
export async function ensureAuditTable() {
  if (!sqlEnabled()) return;
  const pool = await getPool();
  await pool.request().query(`
    IF NOT EXISTS (
      SELECT 1
      FROM INFORMATION_SCHEMA.TABLES
      WHERE TABLE_NAME = '${TABLE}'
    )
    BEGIN
      CREATE TABLE ${TABLE} (
        id INT IDENTITY(1,1) PRIMARY KEY,
        certificateHash VARCHAR(66) NOT NULL UNIQUE,
        txHash VARCHAR(66) NOT NULL,
        operatorAddress VARCHAR(42) NOT NULL,
        status VARCHAR(24) NOT NULL,
        createdAt DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
      );
    END
  `);
}

/** Registra el resultado de emisión en la tabla de auditoría. */
export async function saveCertificateAudit({
  certificateHash,
  txHash,
  operatorAddress,
  status,
}) {
  if (!sqlEnabled()) return;
  const pool = await getPool();
  await pool
    .request()
    .input("certificateHash", sql.VarChar(66), certificateHash)
    .input("txHash", sql.VarChar(66), txHash)
    .input("operatorAddress", sql.VarChar(42), operatorAddress)
    .input("status", sql.VarChar(24), status)
    .query(`
      MERGE ${TABLE} AS target
      USING (
        SELECT
          @certificateHash AS certificateHash,
          @txHash AS txHash,
          @operatorAddress AS operatorAddress,
          @status AS status
      ) AS source
      ON target.certificateHash = source.certificateHash
      WHEN MATCHED THEN
        UPDATE SET
          txHash = source.txHash,
          operatorAddress = source.operatorAddress,
          status = source.status
      WHEN NOT MATCHED THEN
        INSERT (certificateHash, txHash, operatorAddress, status)
        VALUES (source.certificateHash, source.txHash, source.operatorAddress, source.status);
    `);
}

/** Busca auditoría por hash; retorna null si no existe o SQL no configurado. */
export async function findCertificateAudit(certificateHash) {
  if (!sqlEnabled()) return null;
  const pool = await getPool();
  const result = await pool
    .request()
    .input("certificateHash", sql.VarChar(66), certificateHash)
    .query(`
      SELECT TOP 1
        certificateHash,
        txHash,
        operatorAddress,
        status,
        createdAt
      FROM ${TABLE}
      WHERE certificateHash = @certificateHash
    `);
  return result.recordset[0] ?? null;
}

/** Busca auditoría por txHash; retorna null si no existe o SQL no configurado. */
export async function findCertificateAuditByTxHash(txHash) {
  if (!sqlEnabled()) return null;
  const pool = await getPool();
  const result = await pool
    .request()
    .input("txHash", sql.VarChar(66), txHash)
    .query(`
      SELECT TOP 1
        certificateHash,
        txHash,
        operatorAddress,
        status,
        createdAt
      FROM ${TABLE}
      WHERE txHash = @txHash
    `);
  return result.recordset[0] ?? null;
}

