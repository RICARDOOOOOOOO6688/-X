import HomePage from "./pages/HomePage.vue";

export default {
  id: "home",
  name: "首页",
  enabled: true,
  route: "/",
  routes: [
    { path: "/", name: "home", component: HomePage, meta: { immersive: true } },
  ],
};