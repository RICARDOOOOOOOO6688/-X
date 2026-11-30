import EducationPage from "./pages/EducationPage.vue";

export default {
  id: "education",
  name: "健康科普",
  enabled: true,
  route: "/education",
  routes: [
    { path: "/education", name: "education", component: EducationPage },
    {
      path: "/education/:id",
      name: "education-article",
      component: () => import("./pages/EducationArticle.vue"),
    },
  ],
};
