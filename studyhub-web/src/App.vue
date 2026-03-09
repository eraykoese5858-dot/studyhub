<script setup lang="ts">
</script>

<template>
  <div class="app-shell">
    <header class="navbar">
      <router-link to="/modules" class="brand">StudyHub</router-link>

      <nav class="nav-links">
        <router-link to="/modules">Modules</router-link>
      </nav>
    </header>

    <router-view />
  </div>
</template>

<style scoped>
.app-shell {
  min-height: 100vh;
  background: #f7f7f8;
}

.navbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 24px;
  background: white;
  border-bottom: 1px solid #e5e7eb;
}

.brand {
  font-weight: 700;
  font-size: 20px;
  color: #111827;
  text-decoration: none;
}

.nav-links {
  display: flex;
  gap: 16px;
}

.nav-links a {
  color: #374151;
  text-decoration: none;
}

.nav-links a.router-link-active {
  font-weight: 600;
}
</style>