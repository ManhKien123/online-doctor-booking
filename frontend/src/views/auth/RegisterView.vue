<template>
  <div class="container" style="max-width: 560px">
    <div class="card">
      <h2>Register</h2>
      <form class="grid" @submit.prevent="submit">
        <input v-model="form.username" placeholder="Username" />
        <input v-model="form.fullName" placeholder="Full name" />
        <input v-model="form.email" placeholder="Email" />
        <input v-model="form.password" type="password" placeholder="Password" />
        <input v-model="form.phone" placeholder="Phone" />
        <input v-model="form.dateOfBirth" type="date" />
        <select v-model="form.gender">
          <option value="">Gender</option>
          <option value="male">Male</option>
          <option value="female">Female</option>
        </select>
        <textarea v-model="form.address" placeholder="Address"></textarea>
        <button>Create account</button>
      </form>
      <router-link to="/login">Back to login</router-link>
    </div>
  </div>
</template>

<script setup>
import { reactive } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../../stores/auth';
const router = useRouter();
const auth = useAuthStore();
const form = reactive({ username: '', fullName: '', email: '', password: '', phone: '', dateOfBirth: '', gender: '', address: '', role: 'patient' });
async function submit() {
  try {
    await auth.register(form);
    router.push('/patient/book');
  } catch (error) {
    alert(error.response?.data?.message || error.message);
  }
}
</script>
