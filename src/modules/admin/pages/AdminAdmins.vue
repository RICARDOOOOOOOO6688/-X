<script setup>
import { onMounted, reactive, ref } from "vue";
import AdminLayout from "../components/AdminLayout.vue";
import { apiGet, apiSend } from "../../../services/api/client.js";

const items = ref([]);
const loading = ref(true);
const error = ref("");
const creating = ref(false);

const form = reactive({
  username: "",
  displayName: "",
  role: "admin",
  password: "",
});

async function load() {
  loading.value = true;
  error.value = "";
  try {
    const data = await apiGet("/api/admin/admins");
    items.value = data.items;
  } catch (err) {
    error.value = err.message || "加载失败";
  } finally {
    loading.value = false;
  }
}

onMounted(load);

async function createAdmin() {
  error.value = "";
  if (!form.username.trim() || !form.password) {
    error.value = "请填写用户名和密码";
    return;
  }
  creating.value = true;
  try {
    await apiSend("POST", "/api/admin/admins", {
      username: form.username.trim(),
      displayName: form.displayName.trim(),
      role: form.role,
      password: form.password,
    });
    form.username = "";
    form.displayName = "";
    form.password = "";
    form.role = "admin";
    await load();
  } catch (err) {
    error.value = err.message;
  } finally {
    creating.value = false;
  }
}

async function changeRole(item, event) {
  const role = event.target.value;
  try {
    await apiSend("PUT", `/api/admin/admins/${item.id}`, { role });
    await load();
  } catch (err) {
    alert(err.message);
    event.target.value = item.role;
  }
}

async function toggleActive(item) {
  try {
    await apiSend("PUT", `/api/admin/admins/${item.id}`, { active: !item.active });
    await load();
  } catch (err) {
    alert(err.message);
  }
}

async function resetPassword(item) {
  const password = window.prompt(`为「${item.username}」设置新密码（至少 6 位）`);
  if (password === null) return;
  try {
    await apiSend("PUT", `/api/admin/admins/${item.id}`, { password });
    alert("密码已更新");
  } catch (err) {
    alert(err.message);
  }
}

async function remove(item) {
  if (!window.confirm(`确定删除管理员「${item.username}」？`)) return;
  try {
    await apiSend("DELETE", `/api/admin/admins/${item.id}`);
    await load();
  } catch (err) {
    alert(err.message);
  }
}
</script>

<template>
  <AdminLayout>
    <div class="admin-page-head">
      <h1>管理员管理</h1>
    </div>

    <p v-if="error" class="admin-error">{{ error }}</p>

    <form class="admin-card admin-create" @submit.prevent="createAdmin">
      <h2>新增管理员</h2>
      <div class="admin-row">
        <label class="admin-field">
          <span>用户名</span>
          <input v-model="form.username" placeholder="登录用户名" autocomplete="off" />
        </label>
        <label class="admin-field">
          <span>显示名</span>
          <input v-model="form.displayName" placeholder="可选，默认同用户名" />
        </label>
      </div>
      <div class="admin-row">
        <label class="admin-field">
          <span>角色</span>
          <select v-model="form.role">
            <option value="admin">管理员（只管理文章）</option>
            <option value="super">超级管理员（可管理管理员）</option>
          </select>
        </label>
        <label class="admin-field">
          <span>初始密码（至少 6 位）</span>
          <input v-model="form.password" type="password" autocomplete="new-password" />
        </label>
      </div>
      <div class="admin-form-actions">
        <button class="admin-btn admin-btn-primary" type="submit" :disabled="creating">
          {{ creating ? "创建中…" : "创建" }}
        </button>
      </div>
    </form>

    <p v-if="loading" class="admin-muted">加载中…</p>
    <table v-else class="admin-table admin-admins-table">
      <thead>
        <tr>
          <th>用户名</th>
          <th>显示名</th>
          <th>角色</th>
          <th>状态</th>
          <th>操作</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="item in items" :key="item.id">
          <td>{{ item.username }}</td>
          <td>{{ item.displayName }}</td>
          <td>
            <select
              class="admin-role-select"
              :value="item.role"
              @change="changeRole(item, $event)"
            >
              <option value="super">超级管理员</option>
              <option value="admin">管理员</option>
            </select>
          </td>
          <td>
            <span class="admin-badge" :class="item.active ? 'is-published' : 'is-draft'">
              {{ item.active ? "启用" : "已停用" }}
            </span>
          </td>
          <td class="admin-actions">
            <button class="admin-btn admin-btn-sm" type="button" @click="toggleActive(item)">
              {{ item.active ? "停用" : "启用" }}
            </button>
            <button class="admin-btn admin-btn-sm" type="button" @click="resetPassword(item)">
              重置密码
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
