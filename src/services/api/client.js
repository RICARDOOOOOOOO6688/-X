// 后端预留：未来统一在这里配置 API 基础地址和请求行为。
// 页面和业务模块不要直接拼接后端 URL。
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "";

export async function apiGet(path) {
  if (!API_BASE_URL) {
    throw new Error("后端尚未接入：当前原型使用本地模块数据。");
  }
  const response = await fetch(`${API_BASE_URL}${path}`);
  if (!response.ok) throw new Error(`请求失败：${response.status}`);
  return response.json();
}