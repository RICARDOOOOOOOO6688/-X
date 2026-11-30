<script setup>
import { onMounted, ref } from "vue";
import { useRoute } from "vue-router";
import DOMPurify from "dompurify";
import { apiGet } from "../../../services/api/client.js";

const route = useRoute();
const article = ref(null);
const safeHtml = ref("");
const loading = ref(true);
const error = ref("");

onMounted(async () => {
  try {
    const data = await apiGet(`/api/articles/${route.params.id}`);
    article.value = data.article;
    safeHtml.value = DOMPurify.sanitize(data.article.contentHtml || "", {
      USE_PROFILES: { html: true },
    });
  } catch {
    error.value = "文章不存在或已下架。";
  } finally {
    loading.value = false;
  }
});

function formatDate(value) {
  return value ? value.replace("T", " ").slice(0, 10) : "";
}
</script>

<template>
  <article class="edu-article">
    <RouterLink class="edu-back" to="/education">← 返回科普列表</RouterLink>

    <p v-if="loading" class="muted">加载中…</p>
    <div v-else-if="error" class="notice-box notice-warning">{{ error }}</div>

    <template v-else>
      <span class="edu-type">{{ article.category || "科普" }}</span>
      <h1>{{ article.title }}</h1>
      <p class="edu-meta">
        {{ formatDate(article.publishedAt) }}
        <span v-if="article.tags && article.tags.length"> · {{ article.tags.join(" / ") }}</span>
      </p>

      <img
        v-if="article.coverUrl"
        class="edu-cover-full"
        :src="article.coverUrl"
        :alt="article.coverAlt || article.title"
      />

      <div class="edu-content" v-html="safeHtml"></div>

      <section v-if="article.attachments && article.attachments.length" class="edu-attach">
        <h2>附件下载</h2>
        <ul>
          <li v-for="file in article.attachments" :key="file.url">
            <a :href="file.url" :download="file.name">{{ file.name }}</a>
          </li>
        </ul>
      </section>

      <p class="edu-disclaimer">
        本文为健康科普参考，不构成诊断或治疗建议。如有疑问，请咨询专业医生。
      </p>
    </template>
  </article>
</template>

<style scoped>
.edu-article {
  max-width: 760px;
  margin: 0 auto;
}

.edu-back {
  display: inline-block;
  margin-bottom: 26px;
  color: #5365bb;
  text-decoration: none;
  font-size: 14px;
}

.edu-back:hover {
  text-decoration: underline;
}

.edu-type {
  display: block;
  color: #7b88c8;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.08em;
}

.edu-article h1 {
  margin: 12px 0 10px;
  color: #1d2a46;
  font-size: clamp(26px, 3.6vw, 38px);
  line-height: 1.4;
}

.edu-meta {
  margin: 0 0 26px;
  color: #8993a6;
  font-size: 13px;
}

.edu-cover-full {
  width: 100%;
  max-height: 420px;
  margin-bottom: 28px;
  border-radius: 16px;
  object-fit: cover;
}

.edu-content {
  color: #2c3648;
  font-size: 16px;
  line-height: 2;
}

.edu-content :deep(h2) {
  margin: 34px 0 12px;
  color: #1d2a46;
  font-size: 21px;
}

.edu-content :deep(p) {
  margin: 0 0 16px;
}

.edu-content :deep(ul),
.edu-content :deep(ol) {
  margin: 0 0 16px;
  padding-left: 1.4em;
}

.edu-content :deep(li) {
  margin: 6px 0;
}

.edu-content :deep(img) {
  max-width: 100%;
  height: auto;
  border-radius: 12px;
}

.edu-content :deep(a) {
  color: #5365bb;
}

.edu-attach {
  margin-top: 34px;
  padding: 20px 22px;
  border: 1px solid #e6e9f1;
  border-radius: 14px;
  background: #fafbfe;
}

.edu-attach h2 {
  margin: 0 0 12px;
  font-size: 16px;
  color: #1d2a46;
}

.edu-attach ul {
  margin: 0;
  padding-left: 1.2em;
}

.edu-attach a {
  color: #5365bb;
  font-size: 14px;
}

.edu-disclaimer {
  margin: 40px 0 0;
  padding-top: 18px;
  border-top: 1px solid #e6e9f1;
  color: #8993a6;
  font-size: 12.5px;
  line-height: 1.9;
}
</style>
