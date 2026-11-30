import { apiGet } from "../../services/api/client.js";

async function requireAuth(to) {
  try {
    await apiGet("/api/auth/me");
    return true;
  } catch {
    return { name: "admin-login", query: { next: to.fullPath } };
  }
}

export default {
  id: "admin",
  name: "管理",
  enabled: true,
  nav: false,
  route: "/admin",
  routes: [
    {
      path: "/admin/login",
      name: "admin-login",
      component: () => import("./pages/AdminLogin.vue"),
      meta: { admin: true },
    },
    {
      path: "/admin",
      name: "admin-articles",
      component: () => import("./pages/AdminArticles.vue"),
      meta: { admin: true },
      beforeEnter: requireAuth,
    },
    {
      path: "/admin/articles/new",
      name: "admin-article-new",
      component: () => import("./pages/AdminArticleEdit.vue"),
      meta: { admin: true },
      beforeEnter: requireAuth,
    },
    {
      path: "/admin/articles/:id",
      name: "admin-article-edit",
      component: () => import("./pages/AdminArticleEdit.vue"),
      meta: { admin: true },
      beforeEnter: requireAuth,
    },
  ],
};
