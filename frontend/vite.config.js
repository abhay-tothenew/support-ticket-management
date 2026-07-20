import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const portsFile = path.join(repoRoot, '.dev-ports.json');
const preferredFrontendPort = Number(process.env.PORT) || 5173;

function readBackendPort() {
  try {
    const data = JSON.parse(fs.readFileSync(portsFile, 'utf8'));
    if (data.backend) return Number(data.backend);
  } catch {
    // backend may not have started yet
  }

  return Number(process.env.VITE_BACKEND_PORT) || 5001;
}

function writeFrontendPort(port) {
  try {
    const current = fs.existsSync(portsFile)
      ? JSON.parse(fs.readFileSync(portsFile, 'utf8'))
      : {};

    fs.writeFileSync(
      portsFile,
      `${JSON.stringify(
        {
          ...current,
          frontend: port,
          updatedAt: new Date().toISOString(),
        },
        null,
        2
      )}\n`
    );
  } catch {
    // non-fatal in dev
  }
}

function devPortPlugin() {
  return {
    name: 'dev-port-writer',
    configureServer(server) {
      server.httpServer?.once('listening', () => {
        const address = server.httpServer?.address();
        const actualPort =
          typeof address === 'object' && address ? address.port : preferredFrontendPort;

        writeFrontendPort(actualPort);

        if (actualPort !== preferredFrontendPort) {
          console.warn(
            `Port ${preferredFrontendPort} is in use; frontend running on http://localhost:${actualPort}`
          );
        }
      });
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), devPortPlugin()],
  server: {
    port: preferredFrontendPort,
    strictPort: false,
    proxy: {
      '/api': {
        target: `http://localhost:${readBackendPort()}`,
        changeOrigin: true,
        router: () => `http://localhost:${readBackendPort()}`,
      },
    },
  },
});
