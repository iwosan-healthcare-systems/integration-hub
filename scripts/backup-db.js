/**
 * Daily database backup: pg_dump's the full database (custom format,
 * compressed) and uploads it to S3 under S3_BACKUP_PREFIX, then deletes any
 * backup older than BACKUP_RETENTION_DAYS so the bucket only ever holds a
 * rolling window of recent backups.
 *
 * Usage: node scripts/backup-db.js
 * Requires the `pg_dump` client tool on PATH (sudo apt install postgresql-client).
 * Reads the same DB + S3 env vars as the app (.env then .env.local), exactly
 * like server.js and the migrate-*.js scripts do.
 */
import { execFile } from 'child_process';
import { promisify } from 'util';
import { readFileSync, unlinkSync } from 'fs';
import { resolve, dirname, basename } from 'path';
import { fileURLToPath } from 'url';
import { tmpdir } from 'os';
import { S3Client, PutObjectCommand, ListObjectsV2Command, DeleteObjectCommand } from '@aws-sdk/client-s3';

const execFileAsync = promisify(execFile);
const __dirname = dirname(fileURLToPath(import.meta.url));

for (const name of ['.env', '.env.local']) {
  try {
    const content = readFileSync(resolve(__dirname, '..', name), 'utf-8');
    for (const line of content.split('\n')) {
      const t = line.trim();
      if (!t || t.startsWith('#')) continue;
      const eq = t.indexOf('=');
      if (eq > 0) {
        const key = t.slice(0, eq).trim();
        const val = t.slice(eq + 1).trim().replace(/^["']|["']$/g, '');
        if (!process.env[key]) process.env[key] = val;
      }
    }
    console.log(`✓ Loaded ${name}`);
  } catch {
    console.log(`Note: ${name} not found — skipping.`);
  }
}

const S3_BUCKET = process.env.S3_BUCKET;
const BACKUP_PREFIX = process.env.S3_BACKUP_PREFIX || 'backups/db/';
const RETENTION_DAYS = Number(process.env.BACKUP_RETENTION_DAYS) || 3;

if (!S3_BUCKET) {
  console.error('S3_BUCKET is not set — cannot upload backup.');
  process.exit(1);
}

const s3 = new S3Client({ region: process.env.AWS_REGION });

function localDumpPath() {
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  return resolve(tmpdir(), `iwosan-db-${stamp}.dump`);
}

async function runPgDump(outFile) {
  if (process.env.DATABASE_URL) {
    await execFileAsync('pg_dump', [process.env.DATABASE_URL, '-Fc', '--no-owner', '--no-acl', '-f', outFile]);
    return;
  }
  const env = { ...process.env, PGPASSWORD: process.env.DB_PASSWORD };
  await execFileAsync(
    'pg_dump',
    [
      '-h', process.env.DB_HOST || 'localhost',
      '-p', process.env.DB_PORT || '5432',
      '-U', process.env.DB_USER,
      '-d', process.env.DB_NAME,
      '-Fc', '--no-owner', '--no-acl',
      '-f', outFile,
    ],
    { env }
  );
}

async function pruneOldBackups() {
  const cutoff = Date.now() - RETENTION_DAYS * 24 * 60 * 60 * 1000;
  const { Contents } = await s3.send(new ListObjectsV2Command({ Bucket: S3_BUCKET, Prefix: BACKUP_PREFIX }));
  const stale = (Contents ?? []).filter((o) => o.LastModified && o.LastModified.getTime() < cutoff);
  if (stale.length === 0) {
    console.log('No stale backups to delete.');
    return;
  }
  for (const obj of stale) {
    console.log(`Deleting stale backup: ${obj.Key}`);
    await s3.send(new DeleteObjectCommand({ Bucket: S3_BUCKET, Key: obj.Key }));
  }
}

async function main() {
  const localFile = localDumpPath();
  console.log('Running pg_dump …');
  await runPgDump(localFile);

  const key = `${BACKUP_PREFIX}${basename(localFile)}`;
  console.log(`Uploading backup to s3://${S3_BUCKET}/${key} …`);
  await s3.send(new PutObjectCommand({ Bucket: S3_BUCKET, Key: key, Body: readFileSync(localFile) }));

  console.log(`Pruning backups older than ${RETENTION_DAYS} days …`);
  await pruneOldBackups();

  unlinkSync(localFile);
  console.log('Backup complete.');
}

main().catch((err) => {
  console.error('Backup failed:', err);
  process.exit(1);
});
