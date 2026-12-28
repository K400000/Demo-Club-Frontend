<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { authService } from '../services/authService';
import { clubService } from '../services/clubService';
import type { Club } from '../types/club';
import { useToast } from '../composables/useToast';

const router = useRouter();
const toast = useToast();
const clubs = ref<Club[]>([]);
const isLoadingClubs = ref(true);
const isSubmitting = ref(false);
const errorMessage = ref('');
const form = ref({
    name: '',
    email: '',
    password: '',
    club_id: 0,
});

function errorText(error: unknown, fallback: string) {
    const responseError = (error as { response?: { data?: { error?: string; message?: string } } })
        .response?.data;
    return responseError?.error || responseError?.message || fallback;
}

onMounted(async () => {
    try {
        const result = await clubService.getClubs(1, 100);
        clubs.value = result.data;
        form.value.club_id = result.data[0]?.id ?? 0;
    } catch (error) {
        errorMessage.value = errorText(error, 'ไม่สามารถโหลดรายชื่อชมรมได้');
    } finally {
        isLoadingClubs.value = false;
    }
});

async function handleRegister() {
    if (!form.value.club_id) {
        errorMessage.value = 'กรุณาเลือกชมรม';
        return;
    }
    errorMessage.value = '';
    isSubmitting.value = true;
    try {
        await authService.register(form.value);
        toast.success('สร้างบัญชีสำเร็จ กรุณาเข้าสู่ระบบ');
        await router.push('/login');
    } catch (error) {
        errorMessage.value = errorText(error, 'สมัครสมาชิกไม่สำเร็จ กรุณาลองใหม่');
    } finally {
        isSubmitting.value = false;
    }
}
</script>

<template>
    <main class="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-8">
        <section class="w-full max-w-md rounded-xl border border-slate-200 bg-white p-8 shadow-sm">
            <button @click="router.push('/login')" class="mb-4 text-sm font-medium text-indigo-600 hover:text-indigo-800">
                ← กลับเข้าสู่ระบบ
            </button>
            <h1 class="text-2xl font-bold text-slate-900">สมัครสมาชิก</h1>
            <p class="mt-1 text-sm text-slate-500">สร้างบัญชีเพื่อเข้าร่วมกิจกรรมของชมรม</p>

            <form @submit.prevent="handleRegister" class="mt-6 space-y-4">
                <label class="block text-sm font-medium text-slate-700">
                    ชื่อ-นามสกุล
                    <input v-model="form.name" required minlength="2" maxlength="100" autocomplete="name"
                        class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500" />
                </label>
                <label class="block text-sm font-medium text-slate-700">
                    อีเมล
                    <input v-model="form.email" type="email" required autocomplete="email"
                        class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500" />
                </label>
                <label class="block text-sm font-medium text-slate-700">
                    รหัสผ่าน
                    <input v-model="form.password" type="password" required minlength="8" autocomplete="new-password"
                        class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500" />
                    <span class="mt-1 block text-xs font-normal text-slate-500">อย่างน้อย 8 ตัวอักษร</span>
                </label>
                <label class="block text-sm font-medium text-slate-700">
                    ชมรม
                    <select v-model.number="form.club_id" required :disabled="isLoadingClubs || clubs.length === 0"
                        class="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500 disabled:bg-slate-100">
                        <option v-for="club in clubs" :key="club.id" :value="club.id">{{ club.name }}</option>
                    </select>
                </label>
                <p v-if="errorMessage" class="text-sm text-red-600">{{ errorMessage }}</p>
                <button type="submit" :disabled="isSubmitting || isLoadingClubs || clubs.length === 0"
                    class="w-full rounded-lg bg-orange-600 px-4 py-2.5 font-medium text-white transition hover:bg-orange-700 disabled:bg-slate-400">
                    {{ isSubmitting ? 'กำลังสมัครสมาชิก...' : 'สมัครสมาชิก' }}
                </button>
            </form>
        </section>
    </main>
</template>
