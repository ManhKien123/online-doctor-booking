<template>
  <div class="grid">
    <div class="card">
      <h2>1. Search doctor</h2>
      <div class="grid grid-3">
        <input v-model="filters.name" placeholder="Doctor name" />
        <input v-model="filters.specialty" placeholder="Specialty" />
        <input v-model="filters.date" type="date" />
      </div>
      <div class="actions" style="margin-top: 12px">
        <button @click="searchDoctors">Search</button>
      </div>
    </div>

    <div class="card" v-if="doctors.length">
      <h2>2. Select doctor</h2>
      <table class="table">
        <thead><tr><th>Name</th><th>Specialty</th><th>Clinic</th><th></th></tr></thead>
        <tbody>
          <tr v-for="doctor in doctors" :key="doctor.doctor_id">
            <td>{{ doctor.full_name }}</td>
            <td>{{ doctor.specialty?.name }}</td>
            <td>{{ doctor.clinic?.name }}</td>
            <td><button @click="selectDoctor(doctor)">Choose</button></td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="card" v-if="selectedDoctor">
      <h2>3. View available schedule</h2>
      <p><strong>{{ selectedDoctor.full_name }}</strong></p>
      <div class="actions"><button @click="loadSlots">Load slots</button></div>
      <div class="grid grid-3" style="margin-top: 16px">
        <button v-for="slot in slots" :key="slot.slot_id" class="secondary" @click="selectedSlot = slot">
          {{ slot.working_date }} {{ slot.start_time }} - {{ slot.end_time }}
        </button>
      </div>
    </div>

    <div class="card" v-if="selectedSlot">
      <h2>4. Confirm appointment details</h2>
      <p>Selected slot: {{ selectedSlot.working_date }} {{ selectedSlot.start_time }} - {{ selectedSlot.end_time }}</p>
      <div class="grid">
        <input v-model="form.visitType" placeholder="Visit type" />
        <textarea v-model="form.symptoms" placeholder="Symptoms"></textarea>
        <textarea v-model="form.notes" placeholder="Notes"></textarea>
      </div>
      <div class="actions" style="margin-top:12px">
        <button @click="createAppointment">Create PENDING appointment</button>
      </div>
    </div>

    <div class="card" v-if="appointmentId">
      <h2>5. Payment branch</h2>
      <div class="actions">
        <button @click="onlinePayment">Online payment</button>
        <button class="secondary" @click="payAtClinic">Pay at clinic</button>
      </div>
      <p v-if="paymentInfo">Mock success endpoint: <code>{{ paymentInfo.mockSuccessEndpoint }}</code></p>
      <p v-if="paymentInfo">Mock fail endpoint: <code>{{ paymentInfo.mockFailEndpoint }}</code></p>
      <div class="actions" v-if="paymentInfo">
        <button @click="mockCallback('success')">Simulate success</button>
        <button class="secondary" @click="mockCallback('fail')">Simulate fail</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue';
import http from '../../api/http';

const filters = reactive({ name: '', specialty: '', date: '2026-01-15' });
const form = reactive({ visitType: 'CONSULTATION', symptoms: '', notes: '' });
const doctors = ref([]);
const selectedDoctor = ref(null);
const slots = ref([]);
const selectedSlot = ref(null);
const appointmentId = ref('');
const paymentInfo = ref(null);

async function searchDoctors() {
  const { data } = await http.get('/doctors', { params: filters });
  doctors.value = data.data;
}

async function selectDoctor(doctor) {
  selectedDoctor.value = doctor;
  selectedSlot.value = null;
  slots.value = [];
}

async function loadSlots() {
  const { data } = await http.get('/schedules/available-slots', { params: { doctorId: selectedDoctor.value.doctor_id, date: filters.date } });
  slots.value = data.data;
}

async function createAppointment() {
  const payload = {
    doctorId: selectedDoctor.value.doctor_id,
    slotId: selectedSlot.value.slot_id,
    workingDate: selectedSlot.value.working_date,
    visitType: form.visitType,
    symptoms: form.symptoms,
    notes: form.notes
  };
  const { data } = await http.post('/appointments', payload);
  appointmentId.value = data.data.appointmentId;
  alert('Appointment PENDING created and slot locked');
}

async function onlinePayment() {
  const { data } = await http.post(`/payments/appointments/${appointmentId.value}/create`);
  paymentInfo.value = data.data;
}

async function mockCallback(status) {
  const { data } = await http.post(`/payments/${paymentInfo.value.paymentId}/mock-callback?status=${status}`);
  alert(data.message);
}

async function payAtClinic() {
  const { data } = await http.post(`/payments/appointments/${appointmentId.value}/pay-at-clinic`);
  alert(data.message);
}
</script>
