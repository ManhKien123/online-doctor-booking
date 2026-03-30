<template>
  <div>
    <div class="nav">
      <div><strong>Online Doctor Booking</strong></div>
      <div class="actions">
        <router-link to="/">Home</router-link>
        <router-link v-if="auth.role === 'patient'" to="/patient/book">Book</router-link>
        <router-link v-if="auth.role === 'patient'" to="/patient/appointments">My Appointments</router-link>
        <router-link v-if="auth.role === 'doctor'" to="/doctor/schedule">Schedules</router-link>
        <router-link v-if="auth.role === 'doctor'" to="/doctor/appointments">Doctor Appointments</router-link>
        <router-link v-if="auth.role === 'admin'" to="/admin/dashboard">Admin</router-link>
        <span class="badge">{{ auth.user?.role || 'guest' }}</span>
        <button v-if="auth.isAuthenticated" class="secondary" @click="logout">Logout</button>
      </div>
    </div>
    <div class="container">
      <router-view />
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';
const auth = useAuthStore();
const router = useRouter();
function logout() {
  auth.logout();
  router.push('/login');
}
</script>
