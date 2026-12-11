import dotenv from 'dotenv';

dotenv.config();

export type NodeEnv = 'development' | 'test' | 'production';

export interface EnvConfig {
  port: number;
  nodeEnv: NodeEnv;
  databaseUrl: string;
  testDatabaseUrl: string;
  jwtSecret: string;
  jwtExpiresIn: string;
}

const VALID_NODE_ENVS: readonly NodeEnv[] = ['development', 'test', 'production'];

function requireEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

function parsePort(rawPort: string): number {
  const port = Number(rawPort);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(`Invalid PORT environment variable: "${rawPort}"`);
  }
  return port;
}

function parseNodeEnv(rawNodeEnv: string): NodeEnv {
  if (!VALID_NODE_ENVS.includes(rawNodeEnv as NodeEnv)) {
    throw new Error(
      `Invalid NODE_ENV environment variable: "${rawNodeEnv}". Expected one of: ${VALID_NODE_ENVS.join(', ')}`
    );
  }
  return rawNodeEnv as NodeEnv;
}

function parseJwtSecret(rawSecret: string): string {
  if (rawSecret.length < 32) {
    throw new Error('JWT_SECRET environment variable must be at least 32 characters long');
  }
  return rawSecret;
}

export function loadEnv(): EnvConfig {
  const port = parsePort(requireEnv('PORT'));
  const nodeEnv = parseNodeEnv(requireEnv('NODE_ENV'));
  const databaseUrl = requireEnv('DATABASE_URL');
  const testDatabaseUrl = requireEnv('TEST_DATABASE_URL');
  const jwtSecret = parseJwtSecret(requireEnv('JWT_SECRET'));
  const jwtExpiresIn = process.env.JWT_EXPIRES_IN?.trim() || '1h';

  return {
    port,
    nodeEnv,
    databaseUrl,
    testDatabaseUrl,
    jwtSecret,
    jwtExpiresIn,
  };
}

export const env: EnvConfig = loadEnv();
