import { createApp } from "vue";
import App from "./App.vue";
import { router } from "./core/router";
import "./styles/tokens.css";
import "./styles/global.css";

createApp(App).use(router).mount("#app");