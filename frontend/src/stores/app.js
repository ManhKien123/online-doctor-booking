import { defineStore } from 'pinia';

export const useAppStore = defineStore('app', {
  state: () => ({ loading: false, message: '' }),
  actions: {
    setLoading(value) { this.loading = value; },
    setMessage(value) { this.message = value; }
  }
});
