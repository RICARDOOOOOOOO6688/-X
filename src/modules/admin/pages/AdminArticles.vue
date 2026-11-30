<script setup>
import { onMounted, ref } from "vue";
import AdminLayout from "../components/AdminLayout.vue";
import { apiGet, apiSend } from "../../../services/api/client.js";

const items = ref([]);
const loading = ref(true);
const error = ref("");

async function load() {
  loading.value = true;
  error.value = "";
  try {
    const data = await apiGet("/api/admin/articles");
    items.value = data.items;
  } catch (err) {
    error.value = err.message || "加载失败";
  } finally {
    loading.value = false;
  }
}

onMounted(load);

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

    <p v-if="error" class="admin-error">{{ error }}</p>
    <p v-if="loading" class="admin-muted">加载中…</p>
    <p v-else-if="!items.length" class="admin-empty">
      还没有文章，点右上角「新建文章」开始。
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
  </AdminLayout>
</template>
