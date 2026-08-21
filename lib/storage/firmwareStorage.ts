import fs from 'fs';
import path from 'path';
import prisma from '@/lib/db/prisma';
import { FirmwarePackage } from '@/types';

const FIRMWARE_DIR = path.join(process.cwd(), 'public', 'firmware');

function ensureDirectoryExists() {
  if (!fs.existsSync(FIRMWARE_DIR)) {
    fs.mkdirSync(FIRMWARE_DIR, { recursive: true });
  }
}

export async function getFirmwareListAsync(): Promise<FirmwarePackage[]> {
  ensureDirectoryExists();
  try {
    const list = await prisma.firmwarePackage.findMany({
      orderBy: { uploadedAt: 'desc' },
    });

    return list.map((item) => ({
      id: item.id,
      filename: item.filename,
      originalname: item.originalName,
      version: item.version,
      description: item.description || '',
      size: item.sizeBytes,
      download_url: item.downloadUrl,
      uploaded_at: item.uploadedAt.toLocaleString('id-ID'),
    }));
  } catch (error) {
    console.error('Error reading firmware list from MySQL:', error);
    return [];
  }
}

export async function saveFirmwarePackageAsync(
  pkg: Omit<FirmwarePackage, 'id'>
): Promise<FirmwarePackage> {
  ensureDirectoryExists();

  const saved = await prisma.firmwarePackage.upsert({
    where: { filename: pkg.filename },
    update: {
      originalName: pkg.originalname,
      version: pkg.version,
      description: pkg.description,
      sizeBytes: pkg.size,
      downloadUrl: pkg.download_url,
    },
    create: {
      filename: pkg.filename,
      originalName: pkg.originalname,
      version: pkg.version,
      description: pkg.description,
      sizeBytes: pkg.size,
      downloadUrl: pkg.download_url,
    },
  });

  return {
    id: saved.id,
    filename: saved.filename,
    originalname: saved.originalName,
    version: saved.version,
    description: saved.description || '',
    size: saved.sizeBytes,
    download_url: saved.downloadUrl,
    uploaded_at: saved.uploadedAt.toLocaleString('id-ID'),
  };
}

export async function deleteFirmwarePackageAsync(filename: string): Promise<boolean> {
  ensureDirectoryExists();
  const filePath = path.join(FIRMWARE_DIR, filename);

  // 1. Delete physical binary file from disk
  if (fs.existsSync(filePath)) {
    try {
      fs.unlinkSync(filePath);
    } catch (err) {
      console.warn(`Failed to delete binary file ${filename}:`, err);
    }
  }

  // 2. Delete from MySQL database
  try {
    await prisma.firmwarePackage.deleteMany({
      where: { filename },
    });
  } catch (err) {
    console.warn(`Failed to delete firmware package from database:`, err);
  }

  return true;
}
