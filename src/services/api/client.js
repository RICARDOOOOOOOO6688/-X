const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "";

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

export function apiUpload(file) {
  const form = new FormData();
  form.append("file", file);
  return request("/api/upload", { method: "POST", body: form });
}

export function apiImportDocx(file) {
  const form = new FormData();
  form.append("file", file);
  return request("/api/admin/import/docx", { method: "POST", body: form });
}
