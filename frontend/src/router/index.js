import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import MainLayout from '../layouts/MainLayout.vue';
import LoginView from '../views/auth/LoginView.vue';
import RegisterView from '../views/auth/RegisterView.vue';
import HomeView from '../views/HomeView.vue';
import PatientBookView from '../views/patient/PatientBookView.vue';
import PatientAppointmentsView from '../views/patient/PatientAppointmentsView.vue';
import DoctorScheduleView from '../views/doctor/DoctorScheduleView.vue';
import DoctorAppointmentsView from '../views/doctor/DoctorAppointmentsView.vue';
import AdminDashboardView from '../views/admin/AdminDashboardView.vue';

const routes = [
  { path: '/login', component: LoginView },
  { path: '/register', component: RegisterView },
  {
    path: '/',
    component: MainLayout,
    children: [
      { path: '', component: HomeView },
      { path: 'patient/book', component: PatientBookView, meta: { roles: ['patient'] } },
      { path: 'patient/appointments', component: PatientAppointmentsView, meta: { roles: ['patient'] } },
      { path: 'doctor/schedule', component: DoctorScheduleView, meta: { roles: ['doctor'] } },
      { path: 'doctor/appointments', component: DoctorAppointmentsView, meta: { roles: ['doctor'] } },
      { path: 'admin/dashboard', component: AdminDashboardView, meta: { roles: ['admin'] } }
    ]
  }
];

const router = createRouter({ history: createWebHistory(), routes });

router.beforeEach((to) => {
  const auth = useAuthStore();
  if ((to.meta.roles || []).length) {
    if (!auth.isAuthenticated) return '/login';
    if (!to.meta.roles.includes(auth.role)) return '/';
  }
  if ((to.path === '/login' || to.path === '/register') && auth.isAuthenticated) return '/';
});

export default router;
