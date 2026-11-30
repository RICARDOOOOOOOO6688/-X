<script setup>
import "@wangeditor/editor/dist/css/style.css";
import { onBeforeUnmount, onMounted, ref, shallowRef } from "vue";
import { useRoute, useRouter } from "vue-router";
import { Editor, Toolbar } from "@wangeditor/editor-for-vue";
import AdminLayout from "../components/AdminLayout.vue";
import { apiGet, apiImportDocx, apiSend, apiUpload } from "../../../services/api/client.js";

const route = useRoute();
const router = useRouter();
const id = route.params.id ? Number(route.params.id) : null;
const isNew = !id;

const title = ref("");
const category = ref("");
const summary = ref("");
const coverUrl = ref("");
const coverAlt = ref("");
const contentHtml = ref("");
const tagsText = ref("");
const attachments = ref([]);

const loading = ref(!isNew);
const saving = ref(false);
const error = ref("");
const importNote = ref("");

const editorRef = shallowRef(null);
const toolbarConfig = {};
const editorConfig = {
  placeholder: "请输入正文…",
  MENU_CONF: {
    uploadImage: {
      async customUpload(file, insertFn) {
        try {
          const { file: uploaded } = await apiUpload(file);
          insertFn(uploaded.url, uploaded.name, uploaded.url);
        } catch (err) {
          alert(err.message || "图片上传失败");
        }
      },
    },
  },
};

function onCreated(editor) {
  editorRef.value = editor;
}

onMounted(async () => {
  if (isNew) return;
  try {
    const { article } = await apiGet(`/api/admin/articles/${id}`);
    title.value = article.title;
    category.value = article.category;
    summary.value = article.summary;
    coverUrl.value = article.coverUrl;
    coverAlt.value = article.coverAlt;
    contentHtml.value = article.contentHtml;
    tagsText.value = (article.tags || []).join(", ");
    attachments.value = article.attachments || [];
  } catch (err) {
    error.value = err.message || "加载失败";
  } finally {
    loading.value = false;
  }
});

onBeforeUnmount(() => {
  const editor = editorRef.value;
  if (editor) editor.destroy();
});

async function onCoverChange(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  try {
    const { file: uploaded } = await apiUpload(file);
    coverUrl.value = uploaded.url;
  } catch (err) {
    alert(err.message);
  }
  event.target.value = "";
}

async function onDocChange(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  try {
    const { file: uploaded } = await apiUpload(file);
    attachments.value.push({
      name: uploaded.name,
      url: uploaded.url,
      size: uploaded.size,
      mime: uploaded.mime,
    });
  } catch (err) {
    alert(err.message);
  }
  event.target.value = "";
}

function removeAttachment(index) {
  attachments.value.splice(index, 1);
}

async function onImportDocx(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  if (contentHtml.value && !window.confirm("导入会覆盖当前正文，确定继续？")) {
    event.target.value = "";
    return;
  }
  importNote.value = "导入中…";
  try {
    const result = await apiImportDocx(file);
    contentHtml.value = result.html || "";
    importNote.value = result.messages?.length
      ? `已导入（${result.messages.length} 条格式提示）`
      : "已导入";
  } catch (err) {
    importNote.value = "";
    alert(err.message || "导入失败");
  }
  event.target.value = "";
}

function parseTags() {
  return tagsText.value
    .split(/[,，]/)
    .map((tag) => tag.trim())
    .filter(Boolean);
}

async function save(status) {
  error.value = "";
  if (!title.value.trim()) {
    error.value = "请填写标题";
    return;
  }
  saving.value = true;
  const payload = {
    title: title.value.trim(),
    category: category.value.trim(),
    summary: summary.value.trim(),
    coverUrl: coverUrl.value,
    coverAlt: coverAlt.value.trim(),
    contentHtml: contentHtml.value,
    status,
    tags: parseTags(),
    attachments: attachments.value,
  };
  try {
    if (isNew) {
      await apiSend("POST", "/api/admin/articles", payload);
    } else {
      await apiSend("PUT", `/api/admin/articles/${id}`, payload);
    }
    router.push({ name: "admin-articles" });
  } catch (err) {
    error.value = err.message || "保存失败";
  } finally {
    saving.value = false;
  }
}

function formatSize(size) {
  if (!size) return "";
  return size > 1024 * 1024
    ? `${(size / 1024 / 1024).toFixed(1)}MB`
    : `${Math.ceil(size / 1024)}KB`;
}
</script>

<template>
  <AdminLayout>
    <div class="admin-page-head">
      <h1>{{ isNew ? "新建文章" : "编辑文章" }}</h1>
      <RouterLink class="admin-btn" :to="{ name: 'admin-articles' }">返回列表</RouterLink>
    </div>

    <p v-if="error" class="admin-error">{{ error }}</p>
    <p v-if="loading" class="admin-muted">加载中…</p>

    <form v-else class="admin-form" @submit.prevent="save('published')">
      <label class="admin-field">
        <span>标题</span>
        <input v-model="title" placeholder="文章标题" />
      </label>

      <div class="admin-row">
        <label class="admin-field">
          <span>分类</span>
          <input v-model="category" placeholder="如：基础认识" />
        </label>
        <label class="admin-field">
          <span>标签（逗号分隔）</span>
          <input v-model="tagsText" placeholder="如：注意力, 家庭观察" />
        </label>
      </div>

      <label class="admin-field">
        <span>摘要</span>
        <textarea v-model="summary" rows="2" placeholder="列表页展示的一句话摘要"></textarea>
      </label>

      <div class="admin-field">
        <span>封面图</span>
        <div class="admin-cover">
          <img v-if="coverUrl" :src="coverUrl" alt="封面预览" />
          <div class="admin-cover-actions">
            <label class="admin-btn admin-btn-sm">
              上传图片
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                hidden
                @change="onCoverChange"
              />
            </label>
            <button
              v-if="coverUrl"
              type="button"
              class="admin-btn admin-btn-sm admin-btn-danger"
              @click="coverUrl = ''"
            >
              移除
            </button>
          </div>
        </div>
        <input
          v-if="coverUrl"
          v-model="coverAlt"
          class="admin-cover-alt"
          placeholder="封面图替代文字（无障碍）"
        />
      </div>

      <div class="admin-field">
        <span>正文</span>
        <div class="admin-inline">
          <label class="admin-btn admin-btn-sm">
            导入 docx 为正文
            <input type="file" accept=".docx" hidden @change="onImportDocx" />
          </label>
          <span v-if="importNote" class="admin-muted">{{ importNote }}</span>
        </div>
        <div class="admin-editor">
          <Toolbar :editor="editorRef" :defaultConfig="toolbarConfig" mode="default" />
          <Editor
            v-model="contentHtml"
            :defaultConfig="editorConfig"
            mode="default"
            @onCreated="onCreated"
          />
        </div>
      </div>

      <div class="admin-field">
        <span>附件（docx）</span>
        <ul v-if="attachments.length" class="admin-attach-list">
          <li v-for="(item, index) in attachments" :key="item.url">
            <span>{{ item.name }}</span>
            <span class="admin-muted">{{ formatSize(item.size) }}</span>
            <button
              type="button"
              class="admin-btn admin-btn-sm admin-btn-danger"
              @click="removeAttachment(index)"
            >
              移除
            </button>
          </li>
        </ul>
        <label class="admin-btn admin-btn-sm" style="align-self: flex-start">
          上传 docx
          <input type="file" accept=".docx" hidden @change="onDocChange" />
        </label>
      </div>

      <div class="admin-form-actions">
        <button type="button" class="admin-btn" :disabled="saving" @click="save('draft')">
          保存草稿
        </button>
        <button type="submit" class="admin-btn admin-btn-primary" :disabled="saving">
          {{ saving ? "保存中…" : "保存并发布" }}
        </button>
      </div>
    </form>
  </AdminLayout>
</template>
