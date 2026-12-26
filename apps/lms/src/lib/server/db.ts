import { MongoClient, Db, Collection } from 'mongodb';
import dns from 'dns';

// Enable public DNS servers to guarantee SRV record resolution across all local and cloud networks
try {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
} catch {
  // Ignore in environments where setServers is restricted
}

const DEFAULT_URI = 'mongodb://harikishorereddy9908_db_user:GeonixaLoom@ac-qdl9dar-shard-00-00.lsj9dut.mongodb.net:27017,ac-qdl9dar-shard-00-01.lsj9dut.mongodb.net:27017,ac-qdl9dar-shard-00-02.lsj9dut.mongodb.net:27017/loom?ssl=true&replicaSet=atlas-b0p3vc-shard-0&authSource=admin&appName=Cluster0';

function resolveMongoUri(): string {
  const raw = process.env.MONGODB_URI;
  if (!raw) return DEFAULT_URI;

  let cleaned = raw.trim();
  if (cleaned.startsWith('MONGODB_URI=')) {
    cleaned = cleaned.slice('MONGODB_URI='.length).trim();
  }
  if (cleaned.startsWith('=')) {
    cleaned = cleaned.slice(1).trim();
  }
  if (
    (cleaned.startsWith('"') && cleaned.endsWith('"')) ||
    (cleaned.startsWith("'") && cleaned.endsWith("'"))
  ) {
    cleaned = cleaned.slice(1, -1).trim();
  }

  const hasValidScheme =
    cleaned.startsWith('mongodb://') || cleaned.startsWith('mongodb+srv://');
  const hasPlaceholder =
    cleaned.includes('<username>') || cleaned.includes('<password>');

  if (!hasValidScheme || hasPlaceholder) {
    console.warn(
      '[db] Invalid or placeholder MONGODB_URI detected; falling back to default MongoDB URI.'
    );
    return DEFAULT_URI;
  }

  return cleaned;
}

declare global {
  // eslint-disable-next-line no-var
  var _mongoClientPromise: Promise<MongoClient> | undefined;
}

const clientOptions = {
  maxPoolSize: 20,
  minPoolSize: 1,
  serverSelectionTimeoutMS: 25000,
  connectTimeoutMS: 25000,
  tlsAllowInvalidCertificates: true,
};

export async function getMongoClient(): Promise<MongoClient> {
  if (global._mongoClientPromise) {
    try {
      const client = await global._mongoClientPromise;
      return client;
    } catch {
      // Clear rejected promise so subsequent requests retry
      global._mongoClientPromise = undefined;
    }
  }

  const client = new MongoClient(resolveMongoUri(), clientOptions);
  global._mongoClientPromise = client.connect().catch((err) => {
    global._mongoClientPromise = undefined;
    throw err;
  });

  return global._mongoClientPromise;
}

export async function getDb(dbName: string = 'loom'): Promise<Db> {
  const clientInstance = await getMongoClient();
  return clientInstance.db(dbName);
}

export async function getCollection<T extends Record<string, any> = any>(
  collectionName: string,
  dbName: string = 'loom'
): Promise<Collection<T>> {
  const db = await getDb(dbName);
  return db.collection<T>(collectionName);
}

export default getMongoClient;
