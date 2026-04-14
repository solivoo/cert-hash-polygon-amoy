import { Router } from "express";
import {
  ensureAuditTable,
  findCertificateAudit,
  findCertificateAuditByTxHash,
  saveCertificateAudit,
} from "../auditRepository.js";
import { registerCertificateOnChain } from "../blockchain.js";
import { isBytes32Hex } from "../hash.js";

export const certificatesRouter = Router();
const HEX66 = /^0x[a-fA-F0-9]{64}$/;

/**
 * POST /register
 * Body: { hash: "0x..." }
 * Header: x-api-key (debe coincidir con ADMIN_API_KEY)
 */
certificatesRouter.post("/register", async (req, res) => {
  const expected = process.env.ADMIN_API_KEY?.trim();
  if (!expected) {
    res.status(503).json({ error: "ADMIN_API_KEY no configurada en el servidor" });
    return;
  }

  const rawKey = req.headers["x-api-key"];
  const key = Array.isArray(rawKey) ? rawKey[0]?.trim() : rawKey?.trim();
  if (!key || key !== expected) {
    res.status(401).json({ error: "No autorizado" });
    return;
  }

  const { hash } = req.body ?? {};
  if (!isBytes32Hex(hash)) {
    res.status(400).json({ error: "hash debe ser bytes32 en hex (0x + 64 caracteres)" });
    return;
  }

  try {
    await ensureAuditTable();
    const result = await registerCertificateOnChain(hash);
    await saveCertificateAudit({
      certificateHash: hash,
      txHash: result.txHash,
      operatorAddress: result.operatorAddress,
      status: "registered",
    });
    res.status(201).json({ ok: true, ...result });
  } catch (err) {
    console.error(err);
    const msg = err instanceof Error ? err.message : "Error al registrar";
    res.status(500).json({ error: msg });
  }
});

/**
 * GET /tx/:txHash
 * Devuelve datos de auditoría consultando por hash de transacción.
 */
certificatesRouter.get("/tx/:txHash", async (req, res) => {
  const txHash = req.params.txHash;
  if (!HEX66.test(txHash)) {
    res.status(400).json({ error: "txHash inválido (usa 0x + 64 hex)" });
    return;
  }

  try {
    await ensureAuditTable();
    const audit = await findCertificateAuditByTxHash(txHash);
    if (!audit) {
      res.status(404).json({ error: "txHash no encontrado en auditoría" });
      return;
    }
    res.json({ ok: true, audit });
  } catch (err) {
    console.error(err);
    const msg = err instanceof Error ? err.message : "Error consultando auditoría por txHash";
    res.status(500).json({ error: msg });
  }
});

/**
 * GET /:hash
 * Devuelve datos de auditoría de un hash emitido.
 */
certificatesRouter.get("/:hash", async (req, res) => {
  const hash = req.params.hash;
  if (!isBytes32Hex(hash)) {
    res.status(400).json({ error: "hash inválido (usa 0x + 64 hex)" });
    return;
  }

  try {
    await ensureAuditTable();
    const audit = await findCertificateAudit(hash);
    if (!audit) {
      res.status(404).json({ error: "Hash no encontrado en auditoría" });
      return;
    }
    res.json({ ok: true, audit });
  } catch (err) {
    console.error(err);
    const msg = err instanceof Error ? err.message : "Error consultando auditoría";
    res.status(500).json({ error: msg });
  }
});
