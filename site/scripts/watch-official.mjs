// Release watcher with two independent sensors (see docs/SPOTIFY_DOWNLOADS.md):
//  1. Spotify's permanent installer URLs, the only unauthenticated links Spotify publishes, which
//     rotate to the new build at release time. A changed ETag means a new build: the file is
//     downloaded from Spotify with If-Match and its PE ProductVersion, SHA-256 and SHA-1 recorded.
//  2. Optionally, Spotify's desktop update service (probe-update-service.py, needs stored session
//     credentials), which answers with the current build's version, Spotify's http_prefix and its
//     own binary_hash of the file. Both sensors land in the same record per build, keyed by hash:
//     a build seen by both is marked verified when Spotify's hash matches the downloaded file, and
//     flagged as a conflict when it does not.
// Records live in site/data/official.json. The archive's own copies of checked builds are kept in R2
// by the verify workflow (sensors/archive.ts), not here.
import { createHash } from 'node:crypto';
import { createWriteStream } from 'node:fs';
import { mkdtemp, readFile, rename, rm, writeFile, open } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const APP_PLATFORMS = {
  Win32_x86_64: ['windows', 'x64'],
  Win32_ARM64: ['windows', 'arm64'],
  OSX: ['macos', 'x64'],
  OSX_ARM64: ['macos', 'arm64'],
};

export const WATCHED = [
  { id: 'windows-x64', url: 'https://download.scdn.co/SpotifyFullSetupX64.exe', platform: 'windows', architecture: 'x64', machine: 0x8664 },
  { id: 'windows-arm64', url: 'https://download.scdn.co/SpotifyFullSetupARM64.exe', platform: 'windows', architecture: 'arm64', machine: 0xAA64 },
  { id: 'windows-x86', url: 'https://download.scdn.co/SpotifyFullSetup.exe', platform: 'windows', architecture: 'x86', machine: 0x14c },
  { id: 'windows-online', url: 'https://download.scdn.co/SpotifySetup.exe' },
  { id: 'macos-x64', url: 'https://download.scdn.co/Spotify.dmg' },
  { id: 'macos-arm64', url: 'https://download.scdn.co/SpotifyARM64.dmg' },
];
const versionPattern = /^1\.\d{1,5}\.\d{1,5}\.\d{1,8}\.g[0-9a-f]{8,40}$/i;

/** Reads machine type and the VS_VERSIONINFO ProductVersion string from a PE image. */
export function inspectPortableExecutable(buffer) {
  if (buffer.length < 0x40 || buffer.toString('latin1', 0, 2) !== 'MZ') throw new Error('Not a Windows executable');
  const pe = buffer.readUInt32LE(0x3C);
  if (pe + 24 > buffer.length || buffer.readUInt32LE(pe) !== 0x00004550) throw new Error('Missing PE header');
  const machine = buffer.readUInt16LE(pe + 4);
  const key = Buffer.from('ProductVersion\0', 'utf16le');
  const at = buffer.indexOf(key);
  if (at < 0) throw new Error('No ProductVersion resource');
  let offset = at + key.length;
  while (offset + 1 < buffer.length && buffer.readUInt16LE(offset) === 0) offset += 2;
  let end = offset;
  while (end + 1 < buffer.length && buffer.readUInt16LE(end) !== 0) end += 2;
  const productVersion = buffer.toString('utf16le', offset, end).trim();
  if (!versionPattern.test(productVersion)) throw new Error(`Unexpected ProductVersion ${JSON.stringify(productVersion)}`);
  return { machine, productVersion };
}

function headers(response) {
  const size = Number(response.headers.get('content-length'));
  const modified = response.headers.get('last-modified');
  return {
    etag: response.headers.get('etag') ?? null,
    size: Number.isSafeInteger(size) && size > 0 ? size : null,
    lastModified: modified && Number.isFinite(Date.parse(modified)) ? new Date(modified).toISOString() : null,
  };
}

export async function probe(target, fetchImpl = fetch) {
  const response = await fetchImpl(target.url, { method: 'HEAD', redirect: 'error', signal: AbortSignal.timeout(20_000) });
  await response.body?.cancel();
  if (response.status !== 200) throw new Error(`${target.url}: HTTP ${response.status}`);
  const head = headers(response);
  if (!head.etag || !head.size) throw new Error(`${target.url}: no ETag or size`);
  return head;
}

/**
 * Downloads one installer and reads its identity from the bytes. A permanent URL is fetched with
 * If-Match so a build that rotates mid-run fails (412) instead of being mislabeled; a signed
 * update-service link is fetched as is. The whole file is hashed (SHA-256 and SHA-1, the latter
 * for comparison with Spotify's binary_hash whatever its algorithm turns out to be).
 */
export async function capture(target, { url = target.url, etag = null, size = null, expectVersion = null } = {}, directory, fetchImpl = fetch) {
  const path = join(directory, target.id + '.exe');
  const response = await fetchImpl(url, { redirect: 'error', headers: etag ? { 'If-Match': etag } : {}, signal: AbortSignal.timeout(15 * 60_000) });
  if (response.status !== 200 || !response.body) { await response.body?.cancel(); throw new Error(`${url}: HTTP ${response.status} during download`); }
  const head = headers(response);
  const expected = size ?? head.size;
  const sha256 = createHash('sha256'), sha1 = createHash('sha1');
  let bytes = 0;
  await pipeline(Readable.fromWeb(response.body), async function* (source) { for await (const chunk of source) { sha256.update(chunk); sha1.update(chunk); bytes += chunk.length; yield chunk; } }, createWriteStream(path));
  if (expected && bytes !== expected) throw new Error(`${url}: received ${bytes} of ${expected} bytes`);
  const handle = await open(path, 'r');
  let image;
  try {
    // The version resource sits in .rsrc near the end of Spotify's installer; the whole file is small enough to scan.
    image = await handle.readFile();
  } finally { await handle.close(); }
  const { machine, productVersion } = inspectPortableExecutable(image);
  if (machine !== target.machine) throw new Error(`${url}: machine 0x${machine.toString(16)} is not ${target.architecture}`);
  if (expectVersion && expectVersion.toLowerCase() !== productVersion.toLowerCase()) throw new Error(`${url}: file is ${productVersion}, not ${expectVersion}`);
  // A release asset takes the local file's name, so the file is named after the build before any upload.
  const name = `spotify_installer-${productVersion}-${target.architecture}.exe`;
  const named = join(directory, name);
  await rename(path, named);
  return { path: named, sha256: sha256.digest('hex'), sha1: sha1.digest('hex'), size: bytes, lastModified: head.lastModified, etag: head.etag, fullVersion: productVersion, name };
}

/** Version embedded in spotify_installer-<version>-<n>.exe or spotify-autoupdate-<version>-<n>.tbz. */
export function versionFromInstallerName(pathname) {
  let path = pathname;
  try { path = new URL(pathname).pathname; } catch { /* a bare filename has no host */ }
  const name = path.split('/').pop() ?? '';
  const match = /^(?:spotify_installer|spotify-autoupdate)-(1\.\d+\.\d+\.\d+\.g[0-9a-fA-F]+)-\d+\.(?:exe|tbz)$/.exec(name);
  return match ? match[1] : null;
}

/**
 * Downloads a non-PE archive (the macOS tbz the update service returns). Identity is the filename,
 * which the update service builds, checked against the version the protobuf offered.
 */
export async function captureByName(url, { expectVersion, name }, directory, fetchImpl = fetch) {
  const namedVersion = versionFromInstallerName(url);
  if (!namedVersion || namedVersion.toLowerCase() !== expectVersion.toLowerCase())
    throw new Error(`${url}: name is ${namedVersion}, not ${expectVersion}`);
  const path = join(directory, 'capture.bin');
  const response = await fetchImpl(url, { redirect: 'error', signal: AbortSignal.timeout(15 * 60_000) });
  if (response.status !== 200 || !response.body) { await response.body?.cancel(); throw new Error(`${url}: HTTP ${response.status} during download`); }
  const head = headers(response);
  const sha256 = createHash('sha256'), sha1 = createHash('sha1');
  let bytes = 0;
  await pipeline(Readable.fromWeb(response.body), async function* (source) { for await (const chunk of source) { sha256.update(chunk); sha1.update(chunk); bytes += chunk.length; yield chunk; } }, createWriteStream(path));
  const named = join(directory, name);
  await rename(path, named);
  return { path: named, sha256: sha256.digest('hex'), sha1: sha1.digest('hex'), size: bytes, lastModified: head.lastModified, etag: head.etag, fullVersion: expectVersion, name };
}

/** Pure state transition: heads replace the watched section; captured builds are merged by hash. */
export function applyObservations(previous, heads, captures, checkedAt) {
  const watched = { ...(previous?.watched ?? {}) };
  for (const [id, head] of Object.entries(heads)) {
    const before = watched[id] ?? {};
    watched[id] = { ...head, checkedAt, changedAt: before.etag === head.etag ? before.changedAt ?? checkedAt : checkedAt };
  }
  // Deep copies: later steps update records in place, and change detection compares against `previous`.
  const builds = (previous?.builds ?? []).map(build => structuredClone(build));
  for (const build of captures) {
    const index = builds.findIndex(b => b.sha256 === build.sha256);
    if (index >= 0) builds[index] = { ...builds[index], ...build, capturedAt: builds[index].capturedAt, sensors: [...new Set([...(builds[index].sensors ?? []), ...(build.sensors ?? [])])] };
    else builds.unshift(build);
  }
  builds.sort((a, b) => Date.parse(b.lastModified) - Date.parse(a.lastModified) || a.architecture.localeCompare(b.architecture));
  return { schemaVersion: 1, watched, ...(previous?.updateService ? { updateService: structuredClone(previous.updateService) } : {}), builds };
}

/** Fixed key order for the file, so a run that learned nothing new writes byte-identical JSON. */
export function serialize(state) {
  const ordered = { schemaVersion: state.schemaVersion, watched: state.watched, ...(state.updateService ? { updateService: state.updateService } : {}), builds: state.builds };
  return JSON.stringify(ordered, null, 2) + '\n';
}

/** Change detection ignores when a check ran and any key order; only observations count. */
export function canonical(state) {
  const strip = value => Array.isArray(value) ? value.map(strip)
    : value && typeof value === 'object' ? Object.fromEntries(Object.keys(value).sort().filter(key => key !== 'checkedAt').map(key => [key, strip(value[key])]))
    : value;
  return JSON.stringify(strip(state));
}

/**
 * Pure part of the second sensor. Each offer is stored. A matching build (same version and
 * architecture) gets Spotify's http_prefix and binary_hash; the record is verified when that hash
 * equals the downloaded file's SHA-256 or SHA-1, and a conflict otherwise. Offers for builds not
 * captured yet are returned so the caller can download them from the signed link while it lasts.
 * An "up to date" answer (Intel macOS does this for an old claim) is stored as a reading.
 */
export function reconcileUpdateService(state, probe, checkedAt) {
  const offers = { ...(state.updateService?.offers ?? {}) };
  const missing = [];
  for (const [platform, result] of Object.entries(probe?.results ?? {})) {
    if (!result?.fullVersion || !result.httpPrefix) {
      if (result?.upToDate) {
        const mapped = APP_PLATFORMS[platform];
        const previous = offers[platform];
        offers[platform] = { upToDate: true, ...(mapped ? { os: mapped[0], architecture: mapped[1] } : {}), seenAt: previous?.upToDate ? previous.seenAt : checkedAt };
      }
      continue;
    }
    const before = offers[platform];
    const changed = before?.fullVersion !== result.fullVersion || before?.httpPrefix !== result.httpPrefix || before?.binaryHash !== result.binaryHash;
    // poll_interval is jittered per response and left out, so an unchanged offer stays byte-identical.
    // The signed link is a fresh token every response; it is kept until a week before it expires.
    const signed = signedLink(changed ? null : before, result, checkedAt);
    offers[platform] = { fullVersion: result.fullVersion, os: result.os, architecture: result.architecture, httpPrefix: result.httpPrefix,
      binaryHash: result.binaryHash, targetVersion: result.targetVersion, upgradeType: result.upgradeType, seenAt: changed ? checkedAt : before.seenAt, ...signed };
    const build = state.builds.find(b => b.platform === result.os && b.architecture === result.architecture && b.fullVersion.toLowerCase() === result.fullVersion.toLowerCase());
    if (!build) { missing.push(result); continue; }
    const hash = (result.binaryHash ?? '').toLowerCase();
    const matches = hash.length > 0 && (hash === build.sha256 || hash === build.sha1);
    build.updateService = { httpPrefix: result.httpPrefix, binaryHash: result.binaryHash, targetVersion: result.targetVersion,
      seenAt: build.updateService?.seenAt ?? checkedAt, ...signedLink(build.updateService, result, checkedAt) };
    build.sensors = [...new Set([...(build.sensors ?? ['permanent-url']), 'update-service'])];
    if (matches) { build.verified = 'binary_hash'; delete build.conflict; }
    else if (hash) build.conflict = `Spotify's binary_hash ${hash} matches neither sha256 nor sha1 of the file downloaded from ${build.url}`;
  }
  state.updateService = { claim: probe?.claim ?? null, checkedAt, offers };
  return missing;
}

function signedLink(previous, result, checkedAt) {
  const keep = previous?.signedUrl && previous.signedUntil && Date.parse(previous.signedUntil) - Date.parse(checkedAt) > 7 * 86_400_000;
  if (keep) return { signedUrl: previous.signedUrl, signedUntil: previous.signedUntil };
  return result.url && result.signedUntil ? { signedUrl: result.url, signedUntil: result.signedUntil } : {};
}

/** Runs the Python probe when credentials are configured; null when skipped or unusable. */
export function runProbe({ run = spawnSync, env = process.env } = {}) {
  if (!env.SPOTIFY_CREDENTIALS && !env.SPOTIFY_CREDENTIALS_FILE) return null;
  const script = new URL('./probe-update-service.py', import.meta.url).pathname;
  const result = run('python3', [script], { encoding: 'utf8', env, maxBuffer: 16 * 1024 * 1024 });
  if (result.status !== 0) { console.warn(`update-service probe exited with ${result.status}: ${result.stderr?.slice(-500)}`); return null; }
  try {
    const parsed = JSON.parse(result.stdout);
    if (parsed.skipped) { console.warn(`update-service probe skipped: ${parsed.reason}`); return null; }
    return parsed;
  } catch (error) { console.warn(`update-service probe returned no JSON: ${error.message}`); return null; }
}

async function main() {
  const target = new URL('../data/official.json', import.meta.url);
  let previous = null;
  try { previous = JSON.parse(await readFile(target, 'utf8')); } catch (error) { if (error.code !== 'ENOENT') throw error; }
  const checkedAt = new Date().toISOString();
  const heads = {};
  const failures = [];
  for (const watched of WATCHED) {
    try { heads[watched.id] = await probe(watched); }
    catch (error) { failures.push(error.message); }
  }
  if (Object.keys(heads).length === 0) throw new Error(`No permanent URL answered: ${failures.join('; ')}`);
  const changed = WATCHED.filter(w => w.machine && heads[w.id] && heads[w.id].etag !== previous?.watched?.[w.id]?.etag);
  const captures = [];
  const directory = await mkdtemp(join(tmpdir(), 'spotify-official-'));
  const record = (watched, file, extra) => {
    const build = { fullVersion: file.fullVersion, platform: watched.platform, architecture: watched.architecture, sha256: file.sha256, sha1: file.sha1,
      size: file.size, lastModified: file.lastModified, capturedAt: checkedAt, ...extra };
    captures.push(build);
    console.log(`${watched.id}: ${file.fullVersion} sha256=${file.sha256}`);
    return build;
  };
  try {
    for (const watched of changed) {
      const head = heads[watched.id];
      console.log(`${watched.id}: new ETag ${head.etag}, downloading ${head.size} bytes from ${watched.url}`);
      const file = await capture(watched, { etag: head.etag, size: head.size }, directory);
      record(watched, file, { url: watched.url, etag: head.etag, sensors: ['permanent-url'] });
    }
    const next = applyObservations(previous, heads, captures, checkedAt);
    const probe = runProbe();
    if (probe) {
      for (const offer of reconcileUpdateService(next, probe, checkedAt)) {
        if (offer.os === 'macos') {
          const suffix = offer.architecture === 'x64' ? 'x86_64' : offer.architecture;
          const name = `spotify-autoupdate-${offer.fullVersion}-${suffix}.tbz`;
          try {
            console.log(`macos-${offer.architecture}: update service offers ${offer.fullVersion}, downloading from ${offer.httpPrefix}`);
            const file = await captureByName(offer.url, { expectVersion: offer.fullVersion, name }, directory);
            record({ id: `macos-${offer.architecture}`, platform: 'macos', architecture: offer.architecture }, file, { url: offer.httpPrefix, format: 'tbz', sensors: ['update-service'] });
          } catch (error) { console.warn(`macos-${offer.architecture}: ${error.message}`); }
          continue;
        }
        const watched = WATCHED.find(w => w.platform === 'windows' && w.architecture === offer.architecture);
        if (!watched) continue;
        console.log(`${watched.id}: update service offers ${offer.fullVersion}, downloading from ${offer.httpPrefix}`);
        try {
          const file = await capture(watched, { url: offer.url, expectVersion: offer.fullVersion }, directory);
          record(watched, file, { url: offer.httpPrefix, sensors: ['update-service'] });
        } catch (error) { console.warn(`${watched.id}: ${error.message}`); }
      }
      // Builds captured from the signed link now carry Spotify's hash too.
      const merged = applyObservations(next, {}, captures, checkedAt);
      merged.updateService = next.updateService;
      reconcileUpdateService(merged, probe, checkedAt);
      Object.assign(next, merged);
    }
    const differs = !previous || canonical(previous) !== canonical(next);
    if (differs) await writeFile(target, serialize(next));
    if (process.env.GITHUB_OUTPUT) await writeFile(process.env.GITHUB_OUTPUT, `changed=${differs}\n`, { flag: 'a' });
    const conflicts = next.builds.filter(b => b.conflict);
    console.log(differs ? `official.json updated: ${captures.length} new build(s), ${next.builds.length} recorded.` : 'No new Spotify build.');
    for (const build of conflicts) console.warn(`CONFLICT ${build.fullVersion} ${build.architecture}: ${build.conflict}`);
    if (failures.length) console.warn(`Some URLs did not answer: ${failures.join('; ')}`);
  } finally { await rm(directory, { recursive: true, force: true }); }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
