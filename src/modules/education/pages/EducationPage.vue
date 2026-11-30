<script setup>
import { onMounted, ref } from "vue";
import { apiGet } from "../../../services/api/client.js";

const articles = ref([]);
const loading = ref(true);
const error = ref("");

onMounted(async () => {
  try {
    const data = await apiGet("/api/articles");
    articles.value = data.items;
  } catch {
    error.value = "科普内容暂时无法加载，请稍后再试。";
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <section class="module-heading">
    <div class="eyebrow">MODULE 02</div>
    <h1>健康科普</h1>
    <p>把专业知识整理成家长容易理解、便于查阅的内容。</p>
  </section>

  <p v-if="loading" class="muted">加载中…</p>
  <div v-else-if="error" class="notice-box notice-warning">{{ error }}</div>
  <p v-else-if="!articles.length" class="muted">内容整理中，敬请期待。</p>

  <div v-else class="edu-grid">
    <RouterLink
      v-for="article in articles"
      :key="article.id"
      class="edu-card"
      :to="{ name: 'education-article', params: { id: article.id } }"
    >
      <div v-if="article.coverUrl" class="edu-cover">
        <img :src="article.coverUrl" :alt="article.coverAlt || article.title" />
      </div>
      <div class="edu-body">
        <span class="edu-type">{{ article.category || "科普" }}</span>
        <h2>{{ article.title }}</h2>
        <p v-if="article.summary">{{ article.summary }}</p>
        <span class="edu-more">阅读全文 →</span>
      </div>
    </RouterLink>
  </div>
</template>

<style scoped>
.edu-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
  margin-top: 8px;
}

.edu-card {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid #e6e9f1;
  border-radius: 18px;
  background: #fff;
  color: inherit;
  text-decoration: none;
  transition: transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease;
}

.edu-card:hover {
  transform: translateY(-4px);
  border-color: #c9d1e6;
  box-shadow: 0 18px 40px rgba(35, 50, 90, 0.12);
}

.edu-cover {
  aspect-ratio: 16 / 9;
  overflow: hidden;
  background: #eef1f7;
}

.edu-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.edu-body {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 20px 22px 22px;
}

.edu-type {
  color: #7b88c8;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.08em;
}

.edu-body h2 {
  margin: 0;
  font-size: 19px;
  line-height: 1.5;
  color: #1d2a46;
}

.edu-body p {
  margin: 0;
  color: #68748a;
  font-size: 14px;
  line-height: 1.85;
}

.edu-more {
  margin-top: 4px;
  color: #5365bb;
  font-size: 13px;
  font-weight: 600;
}
</style>
