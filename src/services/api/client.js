const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "";

const COMPRESS_THRESHOLD = 300 * 1024;
const MAX_IMAGE_WIDTH = 1600;

function buildUrl(path) {
  return `${API_BASE_URL}${path}`;
}

async function request(path, options = {}) {
  const response = await fetch(buildUrl(path), {
    credentials: "include",
    ...options,
  });

  const type = response.headers.get("content-type") || "";
  const data = type.includes("application/json")
    ? await response.json().catch(() => null)
    : null;

  if (!response.ok) {
    const error = new Error((data && data.error) || `请求失败：${response.status}`);
    error.status = response.status;
    throw error;
  }
  return data;
}

function loadImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("图片读取失败"));
    };
    image.src = url;
  });
}

// 大图上传前在浏览器端压缩为 webp，减少体积；gif 与小图原样上传。
async function compressImage(file) {
  if (!file.type.startsWith("image/") || file.type === "image/gif") return file;
  if (file.size < COMPRESS_THRESHOLD) return file;
  try {
    const image = await loadImage(file);
    const scale = Math.min(1, MAX_IMAGE_WIDTH / image.naturalWidth);
    const width = Math.max(1, Math.round(image.naturalWidth * scale));
    const height = Math.max(1, Math.round(image.naturalHeight * scale));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (!context) return file;
    context.drawImage(image, 0, 0, width, height);
    const blob = await new Promise((resolve) =>
      canvas.toBlob(resolve, "image/webp", 0.82)
    );
    if (!blob || blob.size >= file.size) return file;
    const name = `${file.name.replace(/\.[^.]+$/, "")}.webp`;
    return new File([blob], name, { type: "image/webp" });
  } catch {
    return file;
  }
}

export function apiGet(path) {
  return request(path);
}

export function apiSend(method, path, body) {
  return request(path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

export async function apiUpload(file) {
  const uploadFile = await compressImage(file);
  const form = new FormData();
  form.append("file", uploadFile);
  return request("/api/upload", { method: "POST", body: form });
}

export function apiImportDocx(file) {
  const form = new FormData();
  form.append("file", file);
  return request("/api/admin/import/docx", { method: "POST", body: form });
}
