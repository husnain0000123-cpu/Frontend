import axios from 'axios';

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api', withCredentials: true });
let csrfRequest = null;

/** Fetched once and kept in memory; the matching cookie is HttpOnly. */
const csrfToken = () => {
  csrfRequest ??= api.get('/auth/csrf').then((r) => r.data.csrfToken).catch((error) => { csrfRequest = null; throw error; });
  return csrfRequest;
};

api.interceptors.request.use(async (config) => {
  if (!['get', 'head', 'options'].includes(config.method)) config.headers.set('X-CSRF-Token', await csrfToken());
  return config;
});

api.interceptors.response.use((response) => response, async (error) => {
  if (axios.isCancel(error)) throw error;
  const { response, config } = error;
  if (response?.data?.code === 'CSRF_INVALID' && !config.retried) {
    csrfRequest = null;
    return api({ ...config, retried: true });
  }
  const failure = new Error(response?.data?.message || 'We could not reach the server. Check your connection and try again.');
  Object.assign(failure, { status: response?.status, code: response?.data?.code, fields: response?.data?.errors });
  throw failure;
});

export default api;

const assetBase = (import.meta.env.VITE_ASSET_URL || '').replace(/\/$/, '');
export const assetUrl = (url) => (url?.startsWith('/uploads/') ? assetBase + url : url);

/** Hosts limit the size of a request, so a large photo is made smaller before it is sent. */
async function shrink(file) {
  if (file.size <= 3_000_000) return file;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 1920 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise((resolve) => { canvas.toBlob(resolve, 'image/webp', 0.9); });
    return blob ? new File([blob], 'image.webp', { type: blob.type }) : file;
  } catch { return file; } // The server explains what is wrong with the file.
}

/** Uploads the local files in an image list, one at a time, and returns the final URLs in the same order. */
export async function uploadImages(items) {
  const urls = [];
  for (const item of items) {
    if (!item.file) { urls.push(item.url); continue; }
    const form = new FormData();
    form.append('images', await shrink(item.file));
    urls.push((await api.post('/admin/uploads', form)).data.images[0].url);
  }
  return urls;
}
