import fs from 'fs';
import path from 'path';
import { FirmwarePackage } from '@/types';

const FIRMWARE_DIR = path.join(process.cwd(), 'public', 'firmware');
const META_FILE = path.join(FIRMWARE_DIR, 'firmware-metadata.json');

function ensureDirectoryExists() {
  if (!fs.existsSync(FIRMWARE_DIR)) {
    fs.mkdirSync(FIRMWARE_DIR, { recursive: true });
  }
}

export function getFirmwareList(): FirmwarePackage[] {
  ensureDirectoryExists();
  if (!fs.existsSync(META_FILE)) {
    return [];
  }

  try {
    const raw = fs.readFileSync(META_FILE, 'utf-8');
    const list: FirmwarePackage[] = JSON.parse(raw);

    // Verify physical files exist on disk
    return list.filter((item) => {
      const filePath = path.join(FIRMWARE_DIR, item.filename);
      return fs.existsSync(filePath);
    });
  } catch (error) {
    console.error('Error reading firmware metadata:', error);
    return [];
  }
}

export function saveFirmwarePackage(pkg: Omit<FirmwarePackage, 'id'>): FirmwarePackage {
  ensureDirectoryExists();
  const currentList = getFirmwareList();

  const newPackage: FirmwarePackage = {
    ...pkg,
    id: Date.now(),
  };

  const updatedList = [newPackage, ...currentList];
  fs.writeFileSync(META_FILE, JSON.stringify(updatedList, null, 2), 'utf-8');

  return newPackage;
}

export function deleteFirmwarePackage(filename: string): boolean {
  ensureDirectoryExists();
  const currentList = getFirmwareList();
  const filePath = path.join(FIRMWARE_DIR, filename);

  // Delete physical binary file if exists
  if (fs.existsSync(filePath)) {
    try {
      fs.unlinkSync(filePath);
    } catch (err) {
      console.warn(`Failed to delete binary file ${filename}:`, err);
    }
  }

  // Update metadata
  const updatedList = currentList.filter((item) => item.filename !== filename);
  fs.writeFileSync(META_FILE, JSON.stringify(updatedList, null, 2), 'utf-8');

  return true;
}
