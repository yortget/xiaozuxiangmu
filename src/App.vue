<template>
  <div class="app-shell">
    <SidebarNav />
    <main class="app-main">
      <RouterView />
    </main>
  </div>
</template>

<script setup>
import SidebarNav from './components/gonggongzujian/SidebarNav.vue'
</script>

<style>
.app-shell {
  display: flex;
  min-height: 100vh;
}

.app-main {
  flex: 1;
  min-width: 0;
  margin-left: 64px;
}
</style>
