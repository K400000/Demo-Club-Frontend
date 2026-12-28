<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { clubService } from '../services/clubService';
import { eventService } from '../services/eventService';
import type { Club, PaginationMeta } from '../types/club';
import type { Event, EventPayload } from '../types/event';
import { useAuthStore } from '../stores/authStore';
import { useToast } from '../composables/useToast';

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();
const toast = useToast();
const isAdmin = computed(() => authStore.user?.role?.toUpperCase() === 'ADMIN');
const events = ref<Event[]>([]);
const clubs = ref<Club[]>([]);
const searchQuery = ref('');
const page = ref(1);
const meta = ref<PaginationMeta>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
});
const isLoading = ref(true);
const errorMessage = ref('');
const showForm = ref(false);
const editingId = ref<number | null>(null);
const isSubmitting = ref(false);
const deletingId = ref<number | null>(null);
const formError = ref('');
let debounceTimer: ReturnType<typeof setTimeout> | null = null;

const form = ref<EventPayload>({
    club_id: 0,
    title: '',
    date: '',
});

const selectedClubId = computed(() => {
    const clubId = Number(route.query.club_id);
    return Number.isInteger(clubId) && clubId > 0 ? clubId : undefined;
});

function formatDate(date: string) {
    const parsedDate = new Date(`${date.slice(0, 10)}T00:00:00`);
    return Number.isNaN(parsedDate.getTime())
        ? date
        : parsedDate.toLocaleDateString('th-TH', { year: 'numeric', month: 'long', day: 'numeric' });
}

function errorText(error: unknown, fallback: string) {
    const responseError = (error as { response?: { data?: { error?: string; message?: string } } })
        .response?.data;
    return responseError?.error || responseError?.message || fallback;
}

async function fetchEvents(targetPage = page.value) {
    isLoading.value = true;
    errorMessage.value = '';
    try {
        let result = await eventService.getEvents(targetPage, 10, searchQuery.value, selectedClubId.value);
        if (targetPage > result.meta.totalPages) {
            result = await eventService.getEvents(
                Math.max(1, result.meta.totalPages),
                10,
                searchQuery.value,
                selectedClubId.value,
            );
        }
        events.value = result.data;
        meta.value = result.meta;
        page.value = result.meta.page;
    } catch (error) {
        errorMessage.value = errorText(error, 'ไม่สามารถโหลดรายการกิจกรรมได้');
    } finally {
        isLoading.value = false;
    }
}

async function fetchClubs() {
    try {
        const result = await clubService.getClubs(1, 100);
        clubs.value = result.data;
    } catch (error) {
        toast.error(errorText(error, 'ไม่สามารถโหลดรายชื่อชมรมสำหรับแบบฟอร์มกิจกรรมได้'));
    }
}

watch([searchQuery, selectedClubId], () => {
    if (debounceTimer) clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => void fetchEvents(1), 350);
});

function openCreateForm() {
    editingId.value = null;
    form.value = {
        club_id: clubs.value[0]?.id ?? 0,
        title: '',
        date: '',
    };
    formError.value = '';
    showForm.value = true;
}

function openEditForm(event: Event) {
    editingId.value = event.id;
    form.value = {
        club_id: event.club_id,
        title: event.title,
        date: event.date.slice(0, 10),
    };
    formError.value = '';
    showForm.value = true;
}

function closeForm() {
    showForm.value = false;
    editingId.value = null;
}

async function handleSubmit() {
    const title = form.value.title.trim();
    if (!form.value.club_id || title.length < 3 || !form.value.date) {
        formError.value = 'กรุณาเลือกชมรม กรอกชื่อกิจกรรมอย่างน้อย 3 ตัวอักษร และระบุวันที่';
        return;
    }

    isSubmitting.value = true;
    formError.value = '';
    try {
        const payload = { ...form.value, title };
        const targetPage = editingId.value === null ? 1 : page.value;
        if (editingId.value === null) {
            await eventService.createEvent(payload);
            toast.success('สร้างกิจกรรมสำเร็จ');
        } else {
            await eventService.updateEvent(editingId.value, payload);
            toast.success('อัปเดตกิจกรรมสำเร็จ');
        }
        closeForm();
        await fetchEvents(targetPage);
    } catch (error) {
        formError.value = errorText(error, 'บันทึกกิจกรรมไม่สำเร็จ กรุณาลองใหม่');
    } finally {
        isSubmitting.value = false;
    }
}

async function handleDelete(event: Event) {
    if (!window.confirm(`ยืนยันการลบกิจกรรม "${event.title}" ใช่ไหม?`)) return;
    deletingId.value = event.id;
    try {
        await eventService.deleteEvent(event.id);
        toast.success('ลบกิจกรรมแล้ว');
        const targetPage = events.value.length === 1 && page.value > 1 ? page.value - 1 : page.value;
        await fetchEvents(targetPage);
    } catch (error) {
        toast.error(errorText(error, 'ลบกิจกรรมไม่สำเร็จ กรุณาลองใหม่'));
    } finally {
        deletingId.value = null;
    }
}

function changePage(targetPage: number) {
    if (targetPage < 1 || targetPage > meta.value.totalPages || targetPage === page.value) return;
    void fetchEvents(targetPage);
}

onMounted(() => {
    void fetchEvents();
    void fetchClubs();
});

onUnmounted(() => {
    if (debounceTimer) clearTimeout(debounceTimer);
});
</script>

<template>
    <main class="min-h-screen bg-slate-50 p-5 text-slate-800 sm:p-8">
        <div class="mx-auto max-w-4xl">
            <header class="mb-8 flex flex-wrap items-center justify-between gap-4">
                <div>
                    <button @click="router.push('/clubs')" class="mb-2 text-sm font-medium text-indigo-600 hover:text-indigo-800">
                        ← กลับไปหน้ารายการชมรม
                    </button>
                    <h1 class="text-2xl font-bold text-slate-900">กิจกรรมทั้งหมด</h1>
                    <p class="mt-1 text-sm text-slate-500">ค้นหาและติดตามกิจกรรมจากทุกชมรม</p>
                </div>
                <button v-if="isAdmin" @click="openCreateForm" :disabled="clubs.length === 0"
                    class="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50">
                    + สร้างกิจกรรม
                </button>
            </header>

            <div class="mb-6">
                <input v-model="searchQuery" type="search" placeholder="ค้นหาชื่อกิจกรรม..."
                    class="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
            </div>

            <div v-if="isLoading" class="rounded-xl border border-slate-200 bg-white py-14 text-center text-slate-500">
                กำลังโหลดกิจกรรม...
            </div>
            <div v-else-if="errorMessage" class="rounded-xl border border-red-200 bg-red-50 p-5 text-red-700">
                {{ errorMessage }}
                <button @click="fetchEvents()" class="ml-2 font-semibold underline">ลองอีกครั้ง</button>
            </div>
            <div v-else-if="events.length === 0"
                class="rounded-xl border border-slate-200 bg-white py-14 text-center text-slate-500">
                ไม่พบกิจกรรมที่ตรงกับการค้นหา
            </div>
            <div v-else>
                <div class="grid gap-4 md:grid-cols-2">
                    <article v-for="event in events" :key="event.id"
                        class="flex min-h-40 flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                        <RouterLink :to="`/events/${event.id}`" class="group">
                            <p class="mb-2 text-xs font-semibold uppercase tracking-wide text-orange-600">
                                {{ event.club_name || `ชมรม #${event.club_id}` }}
                            </p>
                            <h2 class="text-lg font-bold text-slate-900 group-hover:text-indigo-600">{{ event.title }}</h2>
                            <p class="mt-2 text-sm text-slate-500">{{ formatDate(event.date) }}</p>
                        </RouterLink>
                        <div v-if="isAdmin" class="mt-4 flex gap-2 border-t border-slate-100 pt-3">
                            <button @click="openEditForm(event)" class="rounded-md border border-slate-300 px-3 py-1.5 text-sm hover:bg-slate-50">
                                แก้ไข
                            </button>
                            <button @click="handleDelete(event)" :disabled="deletingId === event.id"
                                class="rounded-md border border-red-200 px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 disabled:opacity-50">
                                {{ deletingId === event.id ? 'กำลังลบ...' : 'ลบ' }}
                            </button>
                        </div>
                    </article>
                </div>
                <div class="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm text-slate-600">
                    <span>ทั้งหมด {{ meta.total }} กิจกรรม (หน้า {{ page }} / {{ meta.totalPages }})</span>
                    <div class="flex gap-2">
                        <button @click="changePage(page - 1)" :disabled="page <= 1"
                            class="rounded-md border border-slate-300 px-3 py-1.5 hover:bg-white disabled:cursor-not-allowed disabled:opacity-40">
                            ก่อนหน้า
                        </button>
                        <button @click="changePage(page + 1)" :disabled="page >= meta.totalPages"
                            class="rounded-md border border-slate-300 px-3 py-1.5 hover:bg-white disabled:cursor-not-allowed disabled:opacity-40">
                            ถัดไป
                        </button>
                    </div>
                </div>
            </div>
        </div>

        <div v-if="showForm" @click.self="closeForm"
            class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <section class="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
                <h2 class="mb-5 text-xl font-bold text-slate-900">
                    {{ editingId === null ? 'สร้างกิจกรรมใหม่' : 'แก้ไขกิจกรรม' }}
                </h2>
                <form @submit.prevent="handleSubmit" class="space-y-4">
                    <label class="block text-sm font-medium text-slate-700">
                        ชมรม
                        <select v-model.number="form.club_id" required
                            class="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500">
                            <option v-for="club in clubs" :key="club.id" :value="club.id">{{ club.name }}</option>
                        </select>
                    </label>
                    <label class="block text-sm font-medium text-slate-700">
                        ชื่อกิจกรรม
                        <input v-model="form.title" required minlength="3" maxlength="150"
                            class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                    </label>
                    <label class="block text-sm font-medium text-slate-700">
                        วันที่จัดกิจกรรม
                        <input v-model="form.date" type="date" required
                            class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                    </label>
                    <p v-if="formError" class="text-sm text-red-600">{{ formError }}</p>
                    <div class="flex justify-end gap-2 pt-2">
                        <button type="button" @click="closeForm"
                            class="rounded-lg border border-slate-300 px-4 py-2 text-sm hover:bg-slate-50">ยกเลิก</button>
                        <button type="submit" :disabled="isSubmitting"
                            class="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50">
                            {{ isSubmitting ? 'กำลังบันทึก...' : 'บันทึก' }}
                        </button>
                    </div>
                </form>
            </section>
        </div>
    </main>
</template>
