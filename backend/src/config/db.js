import { execSync } from 'node:child_process';
import dns from 'node:dns/promises';
import mongoose from 'mongoose';

const CONNECT_OPTIONS = {
  serverSelectionTimeoutMS: 15000,
};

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

function extractHostnameFromUri(uri) {
  const match = uri.match(/^mongodb(?:\+srv)?:\/\/(?:[^@]+@)?([^/?,]+)/);
  return match?.[1] ?? '';
}

function isAtlasClusterSeedHostname(hostname) {
  return (
    /\.mongodb\.net$/i.test(hostname) &&
    /^cluster\d+\./i.test(hostname) &&
    !hostname.includes('-shard-')
  );
}

function getClusterHostFromSrvUri(srvUri) {
  return new URL(srvUri.replace('mongodb+srv://', 'https://')).hostname;
}

function normalizeAtlasUri(rawUri) {
  if (rawUri.startsWith('mongodb+srv://')) {
    return {
      srvUri: rawUri,
      upgradedFromBadStandard: false,
    };
  }

  if (rawUri.startsWith('mongodb://')) {
    const hostname = extractHostnameFromUri(rawUri);
    if (isAtlasClusterSeedHostname(hostname)) {
      return {
        srvUri: rawUri.replace(/^mongodb:\/\//, 'mongodb+srv://'),
        upgradedFromBadStandard: true,
      };
    }
  }

  return {
    srvUri: null,
    upgradedFromBadStandard: false,
  };
}

async function nodeCanResolveSrv(clusterHost) {
  try {
    await dns.resolveSrv(`_mongodb._tcp.${clusterHost}`);
    return true;
  } catch {
    return false;
  }
}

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

function resolveReplicaSetWithNslookup(clusterHost) {
  try {
    const output = execSync(`nslookup -type=TXT ${clusterHost}`, {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    });
    const match = output.match(/replicaSet=([^&\s"]+)/i);
    return match?.[1] ?? null;
  } catch {
    return null;
  }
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

  const replicaSet = resolveReplicaSetWithNslookup(clusterHost);
  if (replicaSet && !params.has('replicaSet')) {
    params.set('replicaSet', replicaSet);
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

function shouldUseStandardUriFallback(srvUri, error) {
  if (!srvUri.startsWith('mongodb+srv://')) {
    return false;
  }

  return isSrvLookupError(error) || isServerSelectionError(error);
}

async function connectWithStandardUriFallback(srvUri) {
  const standardUri = toStandardAtlasUri(srvUri);

  await mongoose.disconnect().catch(() => {});
  await mongoose.connect(standardUri, CONNECT_OPTIONS);
}

export async function connectDB() {
  const rawUri = process.env.MONGODB_URI;

  if (!rawUri) {
    throw new Error(
      'MONGODB_URI environment variable is not set. Copy backend/.env.example to backend/.env.'
    );
  }

  const atlasUri = normalizeAtlasUri(rawUri);

  if (!atlasUri.srvUri) {
    await mongoose.connect(rawUri, CONNECT_OPTIONS);
    console.log('MongoDB connected');
    return;
  }

  const clusterHost = getClusterHostFromSrvUri(atlasUri.srvUri);
  const nodeSrvResolvable = await nodeCanResolveSrv(clusterHost);
  const mustUseStandardUri =
    atlasUri.upgradedFromBadStandard || !nodeSrvResolvable;

  if (mustUseStandardUri) {
    const reason = atlasUri.upgradedFromBadStandard
      ? 'Invalid mongodb:// URI uses Atlas cluster hostname; upgrading to shard-based standard URI...'
      : 'Node DNS cannot resolve mongodb+srv; using standard connection string...';
    console.warn(reason);

    try {
      await connectWithStandardUriFallback(atlasUri.srvUri);
      console.log('MongoDB connected (standard URI fallback)');
      return;
    } catch (error) {
      console.error(getSrvTroubleshootingMessage());
      console.error('MongoDB connection error:', error.message);
      throw error;
    }
  }

  try {
    await mongoose.connect(atlasUri.srvUri, CONNECT_OPTIONS);
    console.log('MongoDB connected');
  } catch (error) {
    if (!shouldUseStandardUriFallback(atlasUri.srvUri, error)) {
      console.error(getSrvTroubleshootingMessage());
      console.error('MongoDB connection error:', error.message);
      throw error;
    }

    console.warn(
      'mongodb+srv connection failed; retrying with standard connection string...'
    );

    try {
      await connectWithStandardUriFallback(atlasUri.srvUri);
      console.log('MongoDB connected (standard URI fallback)');
    } catch (fallbackError) {
      console.error(getSrvTroubleshootingMessage());
      console.error('MongoDB connection error:', fallbackError.message);

      if (isServerSelectionError(fallbackError)) {
        console.error(
          'Hint: if using Atlas, whitelist your IP under Network Access in the Atlas dashboard.'
        );
      }

      throw fallbackError;
    }
  }
}

export function isDatabaseConnected() {
  return mongoose.connection.readyState === 1;
}
