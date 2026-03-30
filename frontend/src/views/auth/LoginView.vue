<template>
  <div class="container" style="max-width: 480px">
    <div class="card">
      <h2>Login</h2>
      <form class="grid" @submit.prevent="submit">
        <input v-model="form.email" placeholder="Email" />
        <input v-model="form.password" type="password" placeholder="Password" />
        <button>Login</button>
      </form>
      <p>Seed accounts: admin@example.com / Admin@123, doctor1@example.com / Doctor@123, patient1@example.com / Patient@123</p>
      <router-link to="/register">Create account</router-link>
    </div>
  </div>
</template>

<script setup>
import { reactive } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../../stores/auth';
const router = useRouter();
const auth = useAuthStore();
const form = reactive({ email: 'patient1@example.com', password: 'Patient@123' });
async function submit() {
  try {
    await auth.login(form);
    router.push('/');
  } catch (error) {
    alert(error.response?.data?.message || error.message);
  }
}
</script>
