import "dotenv/config";
import cors from "cors";
import express from "express";
import { getPool } from "./db.js";
import { ensureAuditTable } from "./auditRepository.js";
import { certificatesRouter } from "./routes/certificates.js";

const app = express();
const port = process.env.PORT ?? 3001;

app.use(cors());
app.use(express.json());

app.use("/api/certificates", certificatesRouter);

/** Comprueba que el servidor y (opcionalmente) SQL Server responden. */
app.get("/health", async (_req, res) => {
  try {
    if (process.env.SQL_DATABASE) {
      const pool = await getPool();
      await pool.request().query("SELECT 1 AS ok");
    }
    res.json({ status: "ok", db: process.env.SQL_DATABASE ? "connected" : "skipped" });
  } catch (err) {
    console.error(err);
    res.status(503).json({ status: "error", message: "No se pudo conectar a SQL Server" });
  }
});

app.listen(port, () => {
  console.log(`API municipal escuchando en http://localhost:${port}`);
});

// Inicializa SQL (si está configurado), crea base y tabla de auditoría para evitar fallos en la primera petición.
void (async () => {
  try {
    if (process.env.SQL_DATABASE?.trim()) {
      await getPool();
      await ensureAuditTable();
      console.log("SQL inicializado correctamente (base/tabla listas).");
    }
  } catch (err) {
    console.error("No se pudo inicializar SQL automáticamente:", err);
  }
})();
