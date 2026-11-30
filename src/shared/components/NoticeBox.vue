<script setup>
defineProps({
  type: { type: String, default: "info" },
});
</script>

<template>
  <div class="notice-box" :class="`notice-${type}`">
    <slot />
  </div>
</template>