<script setup>
import { onMounted, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { apiGet, apiSend } from "../../../services/api/client.js";
import "../admin.css";

const route = useRoute();
const router = useRouter();

const username = ref("admin");
const password = ref("");
const error = ref("");
const loading = ref(false);

onMounted(async () => {
  try {
    await apiGet("/api/auth/me");
    router.replace("/admin");
  } catch {
    /* 未登录，停留在登录页 */
  }
});

async function submit() {
  error.value = "";
  loading.value = true;
  try {
    await apiSend("POST", "/api/auth/login", {
      username: username.value,
      password: password.value,
    });
    const next = typeof route.query.next === "string" ? route.query.next : "/admin";
    router.replace(next);
  } catch (err) {
    error.value = err.message || "登录失败";
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <div class="admin-login">
    <form class="admin-login-card" @submit.prevent="submit">
      <h1>智护童心 · 控制台</h1>
      <p class="admin-muted">请使用管理员账号登录</p>
      <label>
        用户名
        <input v-model="username" autocomplete="username" required />
      </label>
      <label>
        密码
        <input v-model="password" type="password" autocomplete="current-password" required />
      </label>
      <p v-if="error" class="admin-error">{{ error }}</p>
      <button class="admin-btn admin-btn-primary" :disabled="loading">
        {{ loading ? "登录中…" : "登录" }}
      </button>
    </form>
  </div>
</template>
