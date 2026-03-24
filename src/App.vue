<template>
  <div id="app">
    <router-view />
  </div>
</template>

<script setup>
import { provide } from 'vue'
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()
provide('authStore', authStore)
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

#app {
  font-family: Avenir, Helvetica, Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  height: 100vh;
}

body {
  margin: 0;
  padding: 0;
}
</style>