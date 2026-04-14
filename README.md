# Certificados Municipales Verificables (MVP)

MVP para que un municipio emita certificados (PDF) cuyo hash SHA-256 se registre en **Polygon** y los ciudadanos puedan **verificar** autenticidad desde el navegador.

## Estructura del monorepo

| Carpeta       | Contenido                                      |
|---------------|------------------------------------------------|
| `blockchain/` | Hardhat, contrato `MunicipalCertificates.sol`  |
| `frontend/`   | React (Vite) + Tailwind + Ethers.js v6         |
| `backend/`    | Express + SQL Server (opcional) + registro on-chain vía API |

## Requisitos

- Node.js 18+
- MetaMask (u otro proveedor EIP-1193)
- Cuenta con **MATIC de prueba** en Polygon Amoy (faucet)

## Contrato inteligente

El contrato usa **OpenZeppelin `Ownable`**: solo el propietario (dirección del municipio al desplegar) puede llamar `registerCertificate(bytes32)`. Cualquiera puede llamar `verify(bytes32)` para comprobar si el hash está registrado.

### Compilar

```bash
cd blockchain
npm install
npm run compile
```

### Desplegar en Polygon Amoy (testnet)

1. Crea un archivo `blockchain/.env` con:

   ```env
   PRIVATE_KEY=tu_clave_privada_sin_0x_o_con_0x_segun_hardhat
   AMOY_RPC_URL=https://rpc-amoy.polygon.technology
   ```

   Opcional para verificación en Polygonscan:

   ```env
   POLYGONSCAN_API_KEY=tu_api_key
   ```

2. Obtén MATIC de prueba en un faucet de Amoy (por ejemplo busca “Polygon Amoy faucet”).

3. Despliega:

   ```bash
   cd blockchain
   npm run deploy:amoy
   ```

   Copia la dirección del contrato impresa en consola.

4. (Opcional) Verificar el contrato en el explorador:

   ```bash
   npx hardhat verify --network amoy DIRECCION_DEL_CONTRATO "DIRECCION_OWNER"
   ```

   El constructor recibe `initialOwner` (normalmente la misma cuenta que despliega).

## Frontend

1. Copia `frontend/.env.example` a `frontend/.env` y pon `VITE_CONTRACT_ADDRESS` con la dirección desplegada en Amoy.

2. En **MetaMask**, añade la red **Polygon Amoy**:

   - **Nombre:** Polygon Amoy
   - **RPC:** `https://rpc-amoy.polygon.technology`
   - **Chain ID:** `80002`
   - **Símbolo:** POL (o MATIC)
   - **Explorador:** `https://amoy.polygonscan.com`

3. Instala y ejecuta:

   ```bash
   cd frontend
   npm install
   npm run dev
   ```

4. Conecta la billetera, pulsa **Polygon Amoy** si hace falta, sube un PDF y pulsa **Verificar en blockchain**. La app calcula SHA-256 con `crypto-js` y llama a `verify` en el contrato.

5. Pestaña **Emitir registro (municipio)**: el backend firma `registerCertificate` con `MUNICIPAL_PRIVATE_KEY`. En desarrollo, `npm run dev` en el frontend enruta `/api` al puerto 3001 (ver `frontend/vite.config.ts`).

## Backend (API de registro + auditoría SQL opcional)

1. Copia `backend/.env.example` a `backend/.env` y configura al menos:

   ```env
   CONTRACT_ADDRESS=<mismo contrato que en VITE_CONTRACT_ADDRESS>
   MUNICIPAL_PRIVATE_KEY=<clave de la cuenta owner del contrato>
   ADMIN_API_KEY=<secreto largo para proteger la API>
   ```

   La cuenta de `MUNICIPAL_PRIVATE_KEY` debe ser el **owner** del contrato (la que desplegó o la que pasaste al constructor).

2. Arranca el servidor:

   ```bash
   cd backend
   npm install
   npm run dev
   ```

3. **Registrar un hash** (alternativa a la pestaña del frontend), ejemplo con `curl` en una sola línea:

   ```bash
   curl -s -X POST http://localhost:3001/api/certificates/register -H "Content-Type: application/json" -H "x-api-key: TU_ADMIN_API_KEY" -d "{\"hash\":\"0x...64_hex...\"}"
   ```

4. **Consultar auditoría por hash**:

   ```bash
   curl -s http://localhost:3001/api/certificates/0x...64_hex...
   ```

5. **Consultar auditoría por txHash**:

   ```bash
   curl -s http://localhost:3001/api/certificates/tx/0x...64_hex...
   ```

6. Health check y SQL Server opcional: si defines `SQL_DATABASE`, `/health` intentará `SELECT 1`.
   Además, en el primer registro se crea automáticamente la tabla `CertificateAudit` (si no existe) con:
   - `certificateHash`
   - `txHash`
   - `operatorAddress`
   - `status`
   - `createdAt`

## Registrar hash con Hardhat (sin backend)

Útil para pruebas rápidas con la misma cuenta que Hardhat usa en Amoy:

1. En `blockchain/.env`: `CONTRACT_ADDRESS`, `CERT_HASH` (0x + 64 hex), `PRIVATE_KEY` (owner).

2. Ejecuta:

   ```bash
   cd blockchain
   npm run register:amoy
   ```

## Flujo MVP recomendado

1. Desplegar contrato en Amoy y copiar la dirección al `frontend/.env` y `backend/.env`.
2. Fondear la cuenta owner con POL de prueba en Amoy.
3. Arrancar `backend` y `frontend` (dos terminales).
4. En **Emitir registro**, subir el PDF oficial, introducir `ADMIN_API_KEY` y registrar.
5. En **Verificar**, cualquier usuario sube el mismo PDF y comprueba autenticidad (solo lectura en cadena).

## Seguridad (recordatorios)

- No subas `.env` ni claves privadas al repositorio.
- `ADMIN_API_KEY` solo para operadores del municipio; rota la clave si se filtra.
- `MUNICIPAL_PRIVATE_KEY` debe vivir solo en el servidor; nunca en el bundle del frontend.
- En producción, refuerza la API (HTTPS, IP allowlist, rate limit, auditoría).

## Licencia

MIT (contrato y código de ejemplo).
