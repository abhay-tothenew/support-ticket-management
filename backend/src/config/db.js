import { execSync } from 'node:child_process';
import mongoose from 'mongoose';

const CONNECT_OPTIONS = {
  serverSelectionTimeoutMS: 15000,
};


//JUST FOR TROUBLESHOOTING PURPOSES, DO NOT USE IN PRODUCTION
function getSrvTroubleshootingMessage() {
  return [
    'Could not connect to MongoDB Atlas.',
    'Checklist:',
    '  1. Atlas → Network Access → add your current IP (or 0.0.0.0/0 for dev)',
    '  2. Atlas → Database → Resume cluster if paused',
    '  3. Use MONGODB_URI in backend/.env — never hardcode credentials in source files',
    '  4. Password special chars must be URL-encoded (@ → %40)',
    '  5. Do not use cluster0.xxx.mongodb.net with mongodb:// — use shard hosts or mongodb+srv://',
  ].join('\n');
}


// Parses the output of `nslookup -type=SRV` to extract hostnames.
function parseSrvNslookupOutput(output) {
  const hosts = [];
  const lines = output.split(/\r?\n/);

  for (const line of lines) {
    const match = line.match(/svr hostname\s*=\s*(\S+)/i);
    if (match) {
      hosts.push(match[1]);
    }
  }

  return [...new Set(hosts)];
}

function resolveSrvHostsWithNslookup(clusterHost) {
  const srvName = `_mongodb._tcp.${clusterHost}`;
  const output = execSync(`nslookup -type=SRV ${srvName}`, {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'ignore'],
  });

  const hosts = parseSrvNslookupOutput(output);

  if (hosts.length === 0) {
    throw new Error(`No SRV records found for ${srvName}`);
  }

  return hosts;
}

function toStandardAtlasUri(srvUri) {
  const parsed = new URL(srvUri.replace('mongodb+srv://', 'https://'));
  const credentials = parsed.username
    ? `${parsed.username}:${parsed.password}@`
    : '';
  const clusterHost = parsed.hostname;
  const database = parsed.pathname.replace(/^\//, '') || 'support_tickets';
  const params = new URLSearchParams(parsed.search);

  params.set('ssl', 'true');
  params.set('authSource', 'admin');
  if (!params.has('retryWrites')) {
    params.set('retryWrites', 'true');
  }
  if (!params.has('w')) {
    params.set('w', 'majority');
  }

  const shardHosts = resolveSrvHostsWithNslookup(clusterHost)
    .map((host) => `${host}:27017`)
    .join(',');

  return `mongodb://${credentials}${shardHosts}/${database}?${params.toString()}`;
}

function isSrvLookupError(error) {
  return (
    error?.syscall === 'querySrv' ||
    error?.message?.includes('querySrv') ||
    error?.code === 'ECONNREFUSED'
  );
}

function isServerSelectionError(error) {
  return error?.name === 'MongooseServerSelectionError';
}

export async function connectDB() {
  let uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error(
      'MONGODB_URI environment variable is not set. Copy backend/.env.example to backend/.env.'
    );
  }

  try {
    await mongoose.connect(uri, CONNECT_OPTIONS);
    console.log('MongoDB connected');
    return;
  } catch (error) {
    const canConvertSrv =
      uri.startsWith('mongodb+srv://') && isSrvLookupError(error);

    if (!canConvertSrv) {
      console.error(getSrvTroubleshootingMessage());
      console.error('MongoDB connection error:', error.message);
      throw error;
    }

    console.warn(
      'mongodb+srv DNS lookup failed in Node; retrying with standard connection string...'
    );
  }

  try {
    uri = toStandardAtlasUri(process.env.MONGODB_URI);
    console.log("----->",uri);
    await mongoose.connect(uri, CONNECT_OPTIONS);
    console.log('MongoDB connected (standard URI fallback)');
  } catch (error) {
    console.error(getSrvTroubleshootingMessage());
    console.error('MongoDB connection error:', error.message);

    if (isServerSelectionError(error)) {
      console.error(
        'Hint: if using Atlas, whitelist your IP under Network Access in the Atlas dashboard.'
      );
    }

    throw error;
  }
}

export function isDatabaseConnected() {
  return mongoose.connection.readyState === 1;
}
