import net from 'node:net';

function isPortAvailable(port) {
  return new Promise((resolve) => {
    const server = net.createServer();

    server.once('error', () => resolve(false));
    server.once('listening', () => {
      server.close(() => resolve(true));
    });

    server.listen(port, '127.0.0.1');
  });
}

export async function findAvailablePort(preferredPort, maxAttempts = 20) {
  const start = Number(preferredPort) || 5001;

  for (let offset = 0; offset < maxAttempts; offset += 1) {
    const port = start + offset;
    if (await isPortAvailable(port)) {
      return port;
    }
  }

  throw new Error(`No available port found starting from ${start}`);
}
