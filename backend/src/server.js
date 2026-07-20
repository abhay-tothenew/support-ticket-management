import 'dotenv/config';

import app from './app.js';
import { connectDB } from './config/db.js';
import { writeDevPorts } from './utils/devPorts.js';
import { findAvailablePort } from './utils/findAvailablePort.js';

const PREFERRED_PORT = Number(process.env.PORT) || 5001;

async function start() {
  try {
    await connectDB();

    const port = await findAvailablePort(PREFERRED_PORT);
    writeDevPorts({ backend: port });

    if (port !== PREFERRED_PORT) {
      console.warn(`Port ${PREFERRED_PORT} is in use; listening on ${port} instead`);
    }

    app.listen(port, () => {
      console.log(`Server listening on port ${port}`);
      console.log(`Health check: http://localhost:${port}/api/health`);
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
}

start();
