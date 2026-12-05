export interface OfflinePackStatus {
  modelCached: boolean;
  runtimeCached: boolean;
  allReady: boolean;
  cachedCount: number;
  totalCount: number;
}

const MODEL_CACHE_NAME = 'kisandrishti-models-v1';
const ORT_CACHE_NAME = 'kisandrishti-ort-v1';

export const OFFLINE_MODEL_URLS = [
  '/models/plant_disease_fp16.onnx',
  '/models/model_config.json',
  '/models/preprocessor_config.json',
];

export const OFFLINE_ORT_URLS = [
  '/ort/ort-wasm-simd-threaded.mjs',
  '/ort/ort-wasm-simd-threaded.wasm',
];

async function isUrlInAnyCache(url: string): Promise<boolean> {
  if (typeof caches === 'undefined') return false;
  const match = await caches.match(url, { ignoreSearch: true });
  return Boolean(match);
}

export async function checkOfflinePackStatus(): Promise<OfflinePackStatus> {
  const allUrls = [...OFFLINE_MODEL_URLS, ...OFFLINE_ORT_URLS];
  if (typeof caches === 'undefined') {
    return {
      modelCached: false,
      runtimeCached: false,
      allReady: false,
      cachedCount: 0,
      totalCount: allUrls.length,
    };
  }

  const modelChecks = await Promise.all(OFFLINE_MODEL_URLS.map(isUrlInAnyCache));
  const ortChecks = await Promise.all(OFFLINE_ORT_URLS.map(isUrlInAnyCache));

  const modelCached = modelChecks.every(Boolean);
  const runtimeCached = ortChecks.every(Boolean);
  const cachedCount = [...modelChecks, ...ortChecks].filter(Boolean).length;

  return {
    modelCached,
    runtimeCached,
    allReady: modelCached && runtimeCached,
    cachedCount,
    totalCount: allUrls.length,
  };
}

export async function fetchAndCacheAsset(url: string, cacheName: string): Promise<Response> {
  if (typeof caches !== 'undefined') {
    const existing = await caches.match(url, { ignoreSearch: true });
    if (existing) return existing;
  }

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to fetch ${url} (${response.status})`);
  }

  if (typeof caches !== 'undefined') {
    try {
      const cache = await caches.open(cacheName);
      await cache.put(url, response.clone());
    } catch {
      // Storage quota full — still return response for current session
    }
  }
  return response;
}

export async function downloadOfflinePack(
  onProgress?: (completed: number, total: number, currentFile: string) => void
): Promise<OfflinePackStatus> {
  const tasks: Array<{ url: string; cacheName: string }> = [
    ...OFFLINE_MODEL_URLS.map((url) => ({ url, cacheName: MODEL_CACHE_NAME })),
    ...OFFLINE_ORT_URLS.map((url) => ({ url, cacheName: ORT_CACHE_NAME })),
  ];

  let completed = 0;
  for (const task of tasks) {
    onProgress?.(completed, tasks.length, task.url);
    await fetchAndCacheAsset(task.url, task.cacheName);
    completed += 1;
    onProgress?.(completed, tasks.length, task.url);
  }

  return checkOfflinePackStatus();
}
