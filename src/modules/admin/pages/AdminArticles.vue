<script setup>
import { computed, onMounted, ref } from "vue";
import AdminLayout from "../components/AdminLayout.vue";
import { apiGet, apiSend } from "../../../services/api/client.js";

const items = ref([]);
const total = ref(0);
const page = ref(1);
const pageSize = 10;
const keyword = ref("");
const statusFilter = ref("");
const loading = ref(true);
const error = ref("");

const totalPages = computed(() => Math.max(1, Math.ceil(total.value / pageSize)));

async function load() {
  loading.value = true;
  error.value = "";
  try {
    const params = new URLSearchParams();
    if (keyword.value.trim()) params.set("q", keyword.value.trim());
    if (statusFilter.value) params.set("status", statusFilter.value);
    params.set("page", String(page.value));
    params.set("pageSize", String(pageSize));
    const data = await apiGet(`/api/admin/articles?${params.toString()}`);
    items.value = data.items;
    total.value = data.total;
    page.value = data.page;
  } catch (err) {
    error.value = err.message || "加载失败";
  } finally {
    loading.value = false;
  }
}

onMounted(load);

function search() {
  page.value = 1;
  load();
}

function resetFilters() {
  keyword.value = "";
  statusFilter.value = "";
  search();
}

function goPage(target) {
  if (target < 1 || target > totalPages.value) return;
  page.value = target;
  load();
}

function formatDate(value) {
  return value ? value.replace("T", " ").slice(0, 16) : "";
}

async function toggleStatus(item) {
  try {
    await apiSend("PUT", `/api/admin/articles/${item.id}`, {
      status: item.status === "published" ? "draft" : "published",
    });
    await load();
  } catch (err) {
    alert(err.message);
  }
}

async function remove(item) {
  if (!window.confirm(`确定删除「${item.title}」？`)) return;
  try {
    await apiSend("DELETE", `/api/admin/articles/${item.id}`);
    if (items.value.length === 1 && page.value > 1) page.value -= 1;
    await load();
  } catch (err) {
    alert(err.message);
  }
}
</script>

<template>
  <AdminLayout>
    <div class="admin-page-head">
      <h1>文章管理</h1>
      <RouterLink class="admin-btn admin-btn-primary" :to="{ name: 'admin-article-new' }">
        新建文章
      </RouterLink>
    </div>

    <form class="admin-toolbar" @submit.prevent="search">
      <input v-model="keyword" placeholder="搜索标题、摘要或分类" />
      <select v-model="statusFilter" @change="search">
        <option value="">全部状态</option>
        <option value="published">已发布</option>
        <option value="draft">草稿</option>
      </select>
      <button type="submit" class="admin-btn">搜索</button>
      <button type="button" class="admin-btn" @click="resetFilters">重置</button>
    </form>

    <p v-if="error" class="admin-error">{{ error }}</p>
    <p v-if="loading" class="admin-muted">加载中…</p>
    <p v-else-if="!items.length" class="admin-empty">
      {{ keyword || statusFilter ? "没有符合条件的文章。" : "还没有文章，点右上角「新建文章」开始。" }}
    </p>

    <table v-else class="admin-table">
      <thead>
        <tr>
          <th>标题</th>
          <th>分类</th>
          <th>状态</th>
          <th>更新时间</th>
          <th>操作</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="item in items" :key="item.id">
          <td>
            <RouterLink
              class="admin-link"
              :to="{ name: 'admin-article-edit', params: { id: item.id } }"
            >
              {{ item.title }}
            </RouterLink>
          </td>
          <td>{{ item.category || "—" }}</td>
          <td>
            <span class="admin-badge" :class="`is-${item.status}`">
              {{ item.status === "published" ? "已发布" : "草稿" }}
            </span>
          </td>
          <td class="admin-muted">{{ formatDate(item.updatedAt) }}</td>
          <td class="admin-actions">
            <RouterLink
              class="admin-btn admin-btn-sm"
              :to="{ name: 'admin-article-edit', params: { id: item.id } }"
            >
              编辑
            </RouterLink>
            <button class="admin-btn admin-btn-sm" type="button" @click="toggleStatus(item)">
              {{ item.status === "published" ? "转草稿" : "发布" }}
            </button>
            <button
              class="admin-btn admin-btn-sm admin-btn-danger"
              type="button"
              @click="remove(item)"
            >
              删除
            </button>
          </td>
        </tr>
      </tbody>
    </table>

    <div v-if="total > 0" class="admin-pager">
      <span class="admin-muted">共 {{ total }} 条 · 第 {{ page }} / {{ totalPages }} 页</span>
      <div class="admin-pager-btns">
        <button
          class="admin-btn admin-btn-sm"
          type="button"
          :disabled="page <= 1"
          @click="goPage(page - 1)"
        >
          上一页
        </button>
        <button
          class="admin-btn admin-btn-sm"
          type="button"
          :disabled="page >= totalPages"
          @click="goPage(page + 1)"
        >
          下一页
        </button>
      </div>
    </div>
  </AdminLayout>
</template>
