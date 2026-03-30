<template>
  <div class="card" style="max-width: 700px">
    <h2>Create doctor schedule</h2>
    <form class="grid" @submit.prevent="submit">
      <input v-model="form.doctorId" placeholder="Doctor ID (seed: doc_1)" />
      <input v-model="form.workingDate" type="date" />
      <input v-model="form.startTime" type="time" />
      <input v-model="form.endTime" type="time" />
      <input v-model="form.slotDurationMinutes" type="number" placeholder="Duration minutes" />
      <button>Create schedule and generate slots</button>
    </form>
  </div>
</template>

<script setup>
import { reactive } from 'vue';
import http from '../../api/http';
const form = reactive({ doctorId: 'doc_1', workingDate: '2026-01-16', startTime: '08:00', endTime: '11:00', slotDurationMinutes: 30 });
async function submit() {
  const { data } = await http.post('/schedules', form);
  alert(JSON.stringify(data.data));
}
</script>
