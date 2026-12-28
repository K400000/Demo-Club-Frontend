<script setup lang="ts">
import { ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '../stores/authStore';

const router = useRouter();
const route = useRoute();
const authStore = useAuthStore();

const email = ref('');
const password = ref('');
const errorMsg = ref<string | null>(null);
const loading = ref(false);

async function handleLogin() {
    errorMsg.value = null;
    loading.value = true;
    try {
        await authStore.login({ email: email.value, password: password.value});
        const redirect = typeof route.query.redirect === 'string' &&
            route.query.redirect.startsWith('/') &&
            !route.query.redirect.startsWith('//')
            ? route.query.redirect
            : '/clubs';
        router.push(redirect);
    } catch (err: any) {
        errorMsg.value = err.response?.data?.message || 'อีเมลหรือรหัสผ่านไม่ถูกต้อง';
    } finally {
        loading.value = false;
    }
}
</script>

<template>
  <div class="min-h-screen flex items-center justify-center bg-slate-50 px-4">
    <div class="w-full max-w-md bg-white p-8 rounded-xl border border-slate-200 shadow-sm">
      <h1 class="text-2xl font-bold text-slate-900">เข้าสู่ระบบ</h1>
      <p class="mt-1 text-sm text-slate-500">ระบบจัดการชมรม (Club Management)</p>

      <form @submit.prevent="handleLogin" class="mt-6 space-y-4">
        <div>
          <label class="block text-sm font-medium text-slate-700">อีเมล</label>
          <input
            v-model="email"
            type="email"
            required
            placeholder="admin@club.com"
            class="mt-1 w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
          />
        </div>

        <div>
          <label class="block text-sm font-medium text-slate-700">รหัสผ่าน</label>
          <input
            v-model="password"
            type="password"
            required
            placeholder="••••••••"
            class="mt-1 w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
          />
        </div>

        <p v-if="errorMsg" class="text-sm text-red-600">{{ errorMsg }}</p>

        <button
          type="submit"
          :disabled="loading"
          class="w-full py-2.5 px-4 bg-orange-600 hover:bg-orange-700 disabled:bg-slate-400 text-white font-medium rounded-lg transition"
        >
          {{ loading ? 'กำลังเข้าสู่ระบบ...' : 'เข้าสู่ระบบ' }}
        </button>
      </form>
      <p class="mt-5 text-center text-sm text-slate-500">
        ยังไม่มีบัญชี?
        <RouterLink to="/register" class="font-medium text-indigo-600 hover:text-indigo-800">สมัครสมาชิก</RouterLink>
      </p>
    </div>
  </div>
</template>