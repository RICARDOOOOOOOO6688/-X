<script setup>
import { useRoute } from "vue-router";
import { enabledPlugins } from "./core/plugin-registry";

const route = useRoute();
</script>

<template>
  <div class="site-shell" :class="{ 'is-immersive': route.meta.immersive }">
    <header v-if="!route.meta.immersive" class="topbar">
      <RouterLink class="brand" to="/">
        <span class="brand-mark">童</span>
        <span class="brand-copy">
          <strong>智护童心</strong>
          <small>儿童健康科普与初筛辅助平台</small>
        </span>
      </RouterLink>

      <nav class="main-nav" aria-label="主导航">
        <RouterLink
          v-for="plugin in enabledPlugins"
          :key="plugin.id"
          :to="plugin.route"
          class="nav-link"
          :class="{ active: route.path === plugin.route }"
        >
          {{ plugin.name }}
        </RouterLink>
      </nav>
    </header>

    <main class="main-content" :class="{ 'is-immersive': route.meta.immersive }">
      <RouterView />
    </main>

    <footer v-if="!route.meta.immersive" class="site-footer">
      <span>智护童心 · 原型 V0.4</span>
      <span>本平台提供健康科普与初筛辅助，不提供医学诊断。</span>
    </footer>
  </div>
</template>

