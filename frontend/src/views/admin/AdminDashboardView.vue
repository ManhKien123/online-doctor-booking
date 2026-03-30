<template>
  <div class="grid grid-3">
    <div class="card" v-for="(value, key) in stats" :key="key">
      <h3>{{ key }}</h3>
      <p>{{ value }}</p>
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue';
import http from '../../api/http';
const stats = ref({});
onMounted(async () => {
  const { data } = await http.get('/admin/dashboard');
  stats.value = data.data;
});
</script>
