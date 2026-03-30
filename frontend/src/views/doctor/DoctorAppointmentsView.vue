<template>
  <div class="card">
    <h2>Doctor appointments</h2>
    <table class="table">
      <thead><tr><th>ID</th><th>Status</th><th>Symptoms</th><th></th></tr></thead>
      <tbody>
        <tr v-for="item in items" :key="item.appointment_id">
          <td>{{ item.appointment_id }}</td>
          <td>{{ item.status }}</td>
          <td>{{ item.symptoms }}</td>
          <td><button @click="complete(item.appointment_id)">Mark completed</button></td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue';
import http from '../../api/http';
const items = ref([]);
async function load() {
  const { data } = await http.get('/appointments');
  items.value = data.data;
}
async function complete(id) {
  await http.post(`/appointments/${id}/complete`);
  await load();
}
onMounted(load);
</script>
