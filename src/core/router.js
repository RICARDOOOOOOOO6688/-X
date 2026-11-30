import { createRouter, createWebHistory } from "vue-router";
import { pluginRoutes } from "./plugin-registry";

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    ...pluginRoutes,
    {
      path: "/:pathMatch(.*)*",
      redirect: "/",
    },
  ],
  scrollBehavior() {
    return { top: 0, behavior: "smooth" };
  },
});