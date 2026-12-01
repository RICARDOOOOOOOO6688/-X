<script setup>
import { onMounted, ref } from "vue";
import { useRouter } from "vue-router";
import { apiGet, apiSend } from "../../../services/api/client.js";
import "../admin.css";

const router = useRouter();
const admin = ref(null);

onMounted(async () => {
  try {
    admin.value = (await apiGet("/api/auth/me")).admin;
  } catch {
    router.replace({ name: "admin-login" });
  }
});

async function logout() {
  try {
    await apiSend("POST", "/api/auth/logout");
  } finally {
    router.replace({ name: "admin-login" });
  }
}
</script>

<template>
  <div class="admin">
    <header class="admin-bar">
      <RouterLink class="admin-brand" :to="{ name: 'admin-articles' }">
        <span class="admin-brand-dot"></span>
        智护童心 · 控制台
      </RouterLink>
      <nav class="admin-nav">
        <RouterLink :to="{ name: 'admin-articles' }">文章管理</RouterLink>
        <RouterLink :to="{ name: 'admin-article-new' }">新建文章</RouterLink>
        <RouterLink v-if="admin && admin.role === 'super'" :to="{ name: 'admin-admins' }">
          管理员管理
        </RouterLink>
      </nav>
      <div class="admin-user">
        <span v-if="admin">{{ admin.displayName }}</span>
        <button type="button" @click="logout">退出</button>
      </div>
    </header>
    <main class="admin-main">
      <slot />
    </main>
  </div>
</template>
