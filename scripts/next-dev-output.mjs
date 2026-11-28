import { createHash } from 'node:crypto';
import { lstat, mkdir, realpath, rm, symlink } from 'node:fs/promises';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';

export const localDevOutputDirectory = '.next-dev-local';

function getLocalOutputTarget() {
  const localAppData = process.env.LOCALAPPDATA || join(homedir(), 'AppData', 'Local');
  const workspaceId = createHash('sha256')
    .update(resolve('.').toLowerCase())
    .digest('hex')
    .slice(0, 12);
  return join(localAppData, 'NMD Logistics', 'next-dev', workspaceId);
}

function normalizePath(path) {
  return resolve(path).replace(/[\\/]+$/, '').toLowerCase();
}

export async function prepareNextDevOutput() {
  if (process.platform !== 'win32') return '.next-dev';

  const target = getLocalOutputTarget();
  const link = resolve(localDevOutputDirectory);
  await mkdir(target, { recursive: true });

  let linkStat;
  try {
    linkStat = await lstat(link);
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    await symlink(target, link, 'junction');
    return localDevOutputDirectory;
  }

  if (!linkStat.isSymbolicLink()) {
    throw new Error(`${localDevOutputDirectory} exists but is not the expected local-output junction.`);
  }

  let existingTarget;
  try {
    existingTarget = await realpath(link);
  } catch (error) {
    if (error.code === 'ENOENT') {
      throw new Error(`${localDevOutputDirectory} is a broken junction; it was left unchanged.`);
    }
    throw error;
  }
  const expectedTarget = await realpath(target);
  if (normalizePath(existingTarget) !== normalizePath(expectedTarget)) {
    throw new Error(`${localDevOutputDirectory} points to a different location; it was left unchanged.`);
  }

  return localDevOutputDirectory;
}

export async function cleanNextDevOutput() {
  if (process.platform !== 'win32') {
    await rm('.next-dev', { recursive: true, force: true });
    return;
  }

  const target = getLocalOutputTarget();
  const link = resolve(localDevOutputDirectory);
  let linkStat;
  try {
    linkStat = await lstat(link);
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }

  if (linkStat) {
    if (!linkStat.isSymbolicLink()) {
      throw new Error(`${localDevOutputDirectory} exists but is not the expected local-output junction.`);
    }

    let existingTarget;
    try {
      existingTarget = await realpath(link);
    } catch (error) {
      if (error.code === 'ENOENT') {
        throw new Error(`${localDevOutputDirectory} is a broken junction; it was left unchanged.`);
      }
      throw error;
    }
    const expectedTarget = await realpath(target);
    if (normalizePath(existingTarget) !== normalizePath(expectedTarget)) {
      throw new Error(`${localDevOutputDirectory} points to a different location; it was left unchanged.`);
    }
    await rm(link, { force: true });
  }

  const targetStat = await lstat(target).catch((error) => {
    if (error.code === 'ENOENT') return null;
    throw error;
  });
  if (targetStat?.isSymbolicLink() || (targetStat && !targetStat.isDirectory())) {
    throw new Error('The local Next.js development output is not a regular directory; it was left unchanged.');
  }
  await rm(target, { recursive: true, force: true });
}
