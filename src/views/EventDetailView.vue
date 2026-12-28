<script setup lang="ts">
import { onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { eventService } from '../services/eventService';
import type { Event } from '../types/event';
import { useAuthStore } from '../stores/authStore';
import { useToast } from '../composables/useToast';

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();
const toast = useToast();
const event = ref<Event | null>(null);
const isLoading = ref(true);
const errorMessage = ref('');
const isRegistering = ref(false);
const hasRegistered = ref(false);

function errorText(error: unknown, fallback: string) {
    const responseError = (error as { response?: { data?: { error?: string; message?: string } } })
        .response?.data;
    return responseError?.error || responseError?.message || fallback;
}

function formatDate(date: string) {
    const parsedDate = new Date(`${date.slice(0, 10)}T00:00:00`);
    return Number.isNaN(parsedDate.getTime())
        ? date
        : parsedDate.toLocaleDateString('th-TH', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
}

async function fetchEvent(rawId: string | string[]) {
    const id = Number(rawId);
    if (!Number.isInteger(id) || id <= 0) {
        event.value = null;
        errorMessage.value = 'รหัสกิจกรรมไม่ถูกต้อง';
        isLoading.value = false;
        return;
    }

    isLoading.value = true;
    errorMessage.value = '';
    try {
        event.value = await eventService.getEventById(id);
    } catch (error) {
        errorMessage.value = errorText(error, 'ไม่สามารถโหลดข้อมูลกิจกรรมได้');
    } finally {
        isLoading.value = false;
    }
}

async function registerForEvent() {
    if (!event.value) return;
    isRegistering.value = true;
    try {
        await eventService.registerForEvent(event.value.id);
        hasRegistered.value = true;
        toast.success('ลงทะเบียนเข้าร่วมกิจกรรมสำเร็จ');
    } catch (error) {
        const status = (error as { response?: { status?: number } }).response?.status;
        toast.error(status === 409
            ? 'คุณลงทะเบียนกิจกรรมนี้แล้ว'
            : errorText(error, 'ลงทะเบียนไม่สำเร็จ กรุณาลองใหม่'));
    } finally {
        isRegistering.value = false;
    }
}

onMounted(() => void fetchEvent(route.params.id));
watch(() => route.params.id, (id) => void fetchEvent(id));
</script>

<template>
    <main class="min-h-screen bg-slate-50 p-5 text-slate-800 sm:p-8">
        <div class="mx-auto max-w-3xl">
            <button @click="router.push('/events')" class="mb-6 text-sm font-medium text-indigo-600 hover:text-indigo-800">
                ← กลับไปหน้ากิจกรรม
            </button>

            <div v-if="isLoading" class="rounded-xl border border-slate-200 bg-white py-14 text-center text-slate-500">
                กำลังโหลดรายละเอียดกิจกรรม...
            </div>
            <section v-else-if="errorMessage"
                class="rounded-xl border border-red-200 bg-white p-8 text-center">
                <p class="mb-5 text-red-600">{{ errorMessage }}</p>
                <button @click="router.push('/events')"
                    class="rounded-lg bg-slate-800 px-4 py-2 text-sm font-medium text-white hover:bg-slate-900">
                    กลับหน้ากิจกรรม
                </button>
            </section>
            <article v-else-if="event" class="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                <div class="h-2 bg-gradient-to-r from-orange-500 to-indigo-600"></div>
                <div class="p-6 sm:p-8">
                    <p class="mb-3 text-sm font-semibold text-orange-600">
                        {{ event.club_name || `ชมรม #${event.club_id}` }}
                    </p>
                    <h1 class="text-2xl font-bold text-slate-900 sm:text-3xl">{{ event.title }}</h1>
                    <div class="mt-6 rounded-lg bg-slate-50 p-4">
                        <p class="text-xs font-semibold uppercase tracking-wide text-slate-500">วันและเวลา</p>
                        <p class="mt-1 font-medium text-slate-800">{{ formatDate(event.date) }}</p>
                    </div>
                    <div class="mt-6 flex flex-wrap gap-3">
                        <button v-if="authStore.isAuthenticated" @click="registerForEvent"
                            :disabled="isRegistering || hasRegistered"
                            class="rounded-lg bg-orange-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-60">
                            {{ hasRegistered ? 'ลงทะเบียนแล้ว' : isRegistering ? 'กำลังลงทะเบียน...' : 'ลงทะเบียนเข้าร่วม' }}
                        </button>
                        <button v-else @click="router.push({ name: 'login', query: { redirect: route.fullPath } })"
                            class="rounded-lg bg-orange-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-700">
                            เข้าสู่ระบบเพื่อลงทะเบียน
                        </button>
                        <button @click="router.push(`/clubs/${event.club_id}`)"
                            class="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50">
                            ดูชมรม
                        </button>
                    </div>
                </div>
            </article>
        </div>
    </main>
</template>
