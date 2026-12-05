import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { CropAssessmentReport, UserPreferences } from '../types/assessment';

interface KisanDrishtiDB extends DBSchema {
  reports: {
    key: string;
    value: CropAssessmentReport;
    indexes: { 'by-date': string };
  };
  preferences: {
    key: string;
    value: UserPreferences;
  };
  knowledgeCache: {
    key: string;
    value: {
      id: string;
      version: string;
      checkedAt: string;
      remoteLatestVersion?: string;
    };
  };
}

const DB_NAME = 'kisandrishti-ai-db';
const DB_VERSION = 1;
const PREF_KEY = 'user-prefs';

let dbPromise: Promise<IDBPDatabase<KisanDrishtiDB>> | null = null;

function getDb(): Promise<IDBPDatabase<KisanDrishtiDB>> {
  if (!dbPromise) {
    dbPromise = openDB<KisanDrishtiDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('reports')) {
          const reportStore = db.createObjectStore('reports', { keyPath: 'id' });
          reportStore.createIndex('by-date', 'createdAt');
        }
        if (!db.objectStoreNames.contains('preferences')) {
          db.createObjectStore('preferences');
        }
        if (!db.objectStoreNames.contains('knowledgeCache')) {
          db.createObjectStore('knowledgeCache', { keyPath: 'id' });
        }
      },
    });
  }
  return dbPromise;
}

export async function saveReport(report: CropAssessmentReport): Promise<void> {
  const db = await getDb();
  await db.put('reports', report);
}

export async function getAllReports(): Promise<CropAssessmentReport[]> {
  const db = await getDb();
  const all = await db.getAll('reports');
  return all.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
}

export async function getReportById(id: string): Promise<CropAssessmentReport | undefined> {
  const db = await getDb();
  return db.get('reports', id);
}

export async function deleteReport(id: string): Promise<void> {
  const db = await getDb();
  await db.delete('reports', id);
}

export async function getPreferences(): Promise<UserPreferences> {
  const defaults: UserPreferences = {
    language: 'hi',
    lastDistrictId: 'patna',
    knowledgeVersion: '1.0.0',
  };
  try {
    const db = await getDb();
    const stored = await db.get('preferences', PREF_KEY);
    return stored ? { ...defaults, ...stored } : defaults;
  } catch {
    return defaults;
  }
}

export async function savePreferences(partial: Partial<UserPreferences>): Promise<UserPreferences> {
  const current = await getPreferences();
  const next: UserPreferences = { ...current, ...partial };
  try {
    const db = await getDb();
    await db.put('preferences', next, PREF_KEY);
  } catch {
    // Ignore storage quota errors gracefully
  }
  return next;
}

export async function getKnowledgeMeta(): Promise<{ version: string; checkedAt: string; remoteLatestVersion?: string }> {
  const fallback = { version: '1.0.0', checkedAt: '' };
  try {
    const db = await getDb();
    const row = await db.get('knowledgeCache', 'local-pack');
    return row ?? fallback;
  } catch {
    return fallback;
  }
}

export async function saveKnowledgeMeta(meta: { version: string; checkedAt: string; remoteLatestVersion?: string }): Promise<void> {
  try {
    const db = await getDb();
    await db.put('knowledgeCache', { id: 'local-pack', ...meta });
  } catch {
    // Graceful no-op if IndexedDB restricted
  }
}
