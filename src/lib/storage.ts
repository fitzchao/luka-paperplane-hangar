import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { BackupPayload, PlaneModel, PlaneRecord } from '../types/plane';

interface PaperPlaneDB extends DBSchema {
  records: {
    key: string;
    value: PlaneRecord;
  };
  customPlanes: {
    key: string;
    value: PlaneModel;
  };
  videos: {
    key: string;
    value: Blob;
  };
}

const DB_NAME = 'luka-paperplane-hangar-db';
const DB_VERSION = 1;

let dbPromise: Promise<IDBPDatabase<PaperPlaneDB>> | null = null;

function getDB() {
  if (!dbPromise) {
    dbPromise = openDB<PaperPlaneDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('records')) {
          db.createObjectStore('records', { keyPath: 'planeId' });
        }
        if (!db.objectStoreNames.contains('customPlanes')) {
          db.createObjectStore('customPlanes', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('videos')) {
          db.createObjectStore('videos');
        }
      },
    });
  }
  return dbPromise;
}

export async function getAllRecords(): Promise<Record<string, PlaneRecord>> {
  const db = await getDB();
  const list = await db.getAll('records');
  const map: Record<string, PlaneRecord> = {};
  for (const item of list) {
    map[item.planeId] = item;
  }
  return map;
}

export async function saveRecord(record: PlaneRecord): Promise<void> {
  const db = await getDB();
  await db.put('records', record);
}

export async function getAllCustomPlanes(): Promise<PlaneModel[]> {
  const db = await getDB();
  const list = await db.getAll('customPlanes');
  return list.sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0));
}

export async function saveCustomPlane(plane: PlaneModel, videoBlob?: Blob): Promise<void> {
  const db = await getDB();
  if (videoBlob && plane.videoKey) {
    await db.put('videos', videoBlob, plane.videoKey);
  }
  await db.put('customPlanes', plane);
}

export async function deleteCustomPlane(planeId: string, videoKey?: string): Promise<void> {
  const db = await getDB();
  await db.delete('customPlanes', planeId);
  await db.delete('records', planeId);
  if (videoKey) {
    await db.delete('videos', videoKey);
  }
}

export async function getVideoBlob(videoKey: string): Promise<Blob | undefined> {
  const db = await getDB();
  return db.get('videos', videoKey);
}

export async function exportBackup(): Promise<string> {
  const db = await getDB();
  const records = await db.getAll('records');
  const customPlanes = await db.getAll('customPlanes');
  const payload: BackupPayload = {
    version: 1,
    exportedAt: new Date().toISOString(),
    records,
    customPlanes,
  };
  return JSON.stringify(payload, null, 2);
}

export async function importBackup(jsonText: string): Promise<{ recordsCount: number; customCount: number }> {
  const parsed = JSON.parse(jsonText) as BackupPayload;
  if (!parsed || parsed.version !== 1 || !Array.isArray(parsed.records)) {
    throw new Error('备份文件格式不正确，请选择「Luka 的纸飞机机库」导出的 JSON 备份文件。');
  }
  const db = await getDB();
  const tx = db.transaction(['records', 'customPlanes'], 'readwrite');
  for (const rec of parsed.records) {
    await tx.objectStore('records').put(rec);
  }
  for (const plane of parsed.customPlanes ?? []) {
    await tx.objectStore('customPlanes').put(plane);
  }
  await tx.done;
  return {
    recordsCount: parsed.records.length,
    customCount: (parsed.customPlanes ?? []).length,
  };
}

// Compress a camera/gallery photo to keep IndexedDB fast & light on iPad
export function compressImageFile(file: File, maxDim = 960, quality = 0.82): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('读取图片失败'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('解析图片失败'));
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}
