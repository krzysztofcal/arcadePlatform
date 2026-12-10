import test from 'node:test';
import { X509Certificate } from 'node:crypto';
import assert from 'node:assert/strict';
import { playSupportProductionConnection, playSupportStageConnection } from '../netlify/functions/_shared/play-support-db.mjs';

import { PLAY_SUPPORT_STAGE_CA as ca } from '../netlify/functions/_shared/play-support-stage-ca.mjs';

test('bundled Stage trust anchor matches the verified Supabase CA', () => {
  const certificate = new X509Certificate(ca);
  assert.equal(certificate.ca, true);
  assert.equal(certificate.fingerprint256, '80:70:25:AD:50:D4:ED:21:9D:2C:9C:7D:29:9C:00:4F:82:4E:B0:0C:F7:F6:5A:FE:F6:07:D0:7B:72:E6:CA:FA');
});
const ref = 'krydukthwdvccggbyjfw';
const role = 'play_support_writer';
const direct = `postgresql://${role}:fake%40secret@db.${ref}.supabase.co:5432/postgres`;
const pooler = `postgresql://${role}.${ref}:fake%40secret@aws-0-eu-west-3.pooler.supabase.com:6543/postgres`;

test('only the dedicated Stage writer can use the direct or transaction pooler address', () => {
  assert.deepEqual(playSupportStageConnection(direct, ca), {
    host: `db.${ref}.supabase.co`, port: 5432, username: role,
    database: 'postgres', password: 'fake@secret',
    ssl: { ca, rejectUnauthorized: true }, max: 1, prepare: false, idle_timeout: 20, connect_timeout: 5
  });
  const pooled = playSupportStageConnection(pooler, ca);
  assert.equal(pooled.port, 6543);
  assert.equal(pooled.username, `${role}.${ref}`);
});

test('rejects the privileged fallback, wrong project and URL-level connection overrides', () => {
  for (const url of [
    '', direct.replace(role, 'postgres'), pooler.replace(role, 'postgres'),
    direct.replace(ref, 'otbqfijerkieoxwpxjnm'), pooler.replace(ref, 'otbqfijerkieoxwpxjnm'),
    pooler.replace('aws-0-eu-west-3.pooler.supabase.com', 'unapproved.pooler.supabase.com'),
    pooler.replace('6543', '5432'),
    direct + '?sslmode=disable', direct + '#override', direct + '?', direct + '#', direct.replace('/postgres', '/otherdb')
  ]) {
    assert.throws(() => playSupportStageConnection(url, ca), { message: 'play_support_stage_db_config' });
  }
});

test('requires a configured CA for certificate and hostname verification', () => {
  for (const invalidCa of [undefined, '', 'invalid certificate']) {
    assert.throws(() => playSupportStageConnection(direct, invalidCa), { message: 'play_support_stage_db_config' });
  }
});

const prodRef = 'otbqfijerkieoxwpxjnm';
const prodDirect = `postgresql://${role}:fake%40secret@db.${prodRef}.supabase.co:5432/postgres`;
const prodPooler = `postgresql://${role}.${prodRef}:fake%40secret@aws-1-eu-west-3.pooler.supabase.com:6543/postgres`;

test('Production connection accepts only Production project, writer, approved poolers and valid CA', () => {
  assert.deepEqual(playSupportProductionConnection(prodDirect, ca), {
    host: `db.${prodRef}.supabase.co`, port: 5432, username: role,
    database: 'postgres', password: 'fake@secret',
    ssl: { ca, rejectUnauthorized: true }, max: 1, prepare: false, idle_timeout: 20, connect_timeout: 5
  });
  const pooled1 = playSupportProductionConnection(prodPooler, ca.replace(/\n/g, '\\n'));
  assert.equal(pooled1.host, 'aws-1-eu-west-3.pooler.supabase.com');
  assert.equal(pooled1.port, 6543);
  assert.equal(pooled1.username, `${role}.${prodRef}`);
  assert.equal(pooled1.ssl.ca, ca);
  const pooled0 = playSupportProductionConnection(prodPooler.replace('aws-1-', 'aws-0-'), ca);
  assert.equal(pooled0.host, 'aws-0-eu-west-3.pooler.supabase.com');

  for (const url of [
    '', direct, pooler,
    prodDirect.replace(role, 'postgres'), prodPooler.replace(role, 'postgres'),
    prodPooler.replace('aws-1-eu-west-3.pooler.supabase.com', 'unapproved.pooler.supabase.com'),
    prodPooler.replace('6543', '5432'),
    prodDirect + '?sslmode=disable', prodDirect + '#override', prodDirect.replace('/postgres', '/otherdb')
  ]) {
    assert.throws(() => playSupportProductionConnection(url, ca), { message: 'play_support_production_db_config' });
  }
  for (const invalidCa of [undefined, '', 'invalid certificate']) {
    assert.throws(() => playSupportProductionConnection(prodDirect, invalidCa), { message: 'play_support_production_db_config' });
  }
});
