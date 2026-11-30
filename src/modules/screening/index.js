import ScreeningPage from "./pages/ScreeningPage.vue";

export default {
  id: "screening",
  name: "初筛辅助",
  enabled: true,
  route: "/screening",
  routes: [{ path: "/screening", name: "screening", component: ScreeningPage }],
};