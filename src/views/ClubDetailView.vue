<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { clubService } from '../services/clubService';
import { eventService } from '../services/eventService';
import { memberService } from '../services/memberService';
import type { Club, PaginationMeta } from '../types/club';
import type { Event } from '../types/event';
import type { Member } from '../types/member';

const route = useRoute();
const router = useRouter();

const club = ref<Club | null>(null);
const events = ref<Event[]>([]);
const totalEvents = ref(0);
const members = ref<Member[]>([]);
const memberPage = ref(1);
const memberMeta = ref<PaginationMeta>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
});
const isLoading = ref(false);
const isLoadingMembers = ref(false);
const errorMessage = ref('');
const eventsError = ref('');
const membersError = ref('');

function formatDate(date: string) {
    const parsedDate = new Date(`${date.slice(0, 10)}T00:00:00`);
    return Number.isNaN(parsedDate.getTime())
        ? date
        : parsedDate.toLocaleDateString('th-TH', { year: 'numeric', month: 'long', day: 'numeric' });
}

function getErrorMessage(error: unknown, fallback: string) {
    const responseError = (error as { response?: { data?: { error?: string; message?: string } } })
        .response?.data;
    return responseError?.error || responseError?.message || fallback;
}

async function fetchClubDetail(rawId: string | string[]) {
    const id = Number(rawId);

    if (!Number.isInteger(id) || id <= 0) {
        club.value = null;
        events.value = [];
        totalEvents.value = 0;
        members.value = [];
        memberMeta.value.total = 0;
        errorMessage.value = 'รหัสชมรมไม่ถูกต้อง';
        return;
    }

    isLoading.value = true;
    errorMessage.value = '';
    eventsError.value = '';
    membersError.value = '';
    memberPage.value = 1;
    members.value = [];
    memberMeta.value = { page: 1, limit: 10, total: 0, totalPages: 0 };

    try {
        const [clubResult, eventsResult] = await Promise.allSettled([
            clubService.getClubById(id),
            eventService.getClubEvents(id),
        ]);
        if (clubResult.status === 'rejected') throw clubResult.reason;
        club.value = clubResult.value;
        if (eventsResult.status === 'fulfilled') {
            events.value = eventsResult.value.events;
            totalEvents.value = eventsResult.value.totalEvents;
        } else {
            events.value = [];
            totalEvents.value = 0;
            eventsError.value = getErrorMessage(eventsResult.reason, 'ไม่สามารถโหลดกิจกรรมของชมรมได้');
        }
        await fetchMembers(id, 1);
    } catch (err: unknown) {
        club.value = null;
        const status = (err as { response?: { status?: number } }).response?.status;
        if (status === 404) {
            errorMessage.value = 'ไม่พบชมรมนี้ในระบบ';
        } else {
            errorMessage.value = getErrorMessage(err, 'ไม่สามารถโหลดข้อมูลชมรมได้');
        }
    } finally {
        isLoading.value = false;
    }
}

async function fetchMembers(clubId: number, page: number) {
    isLoadingMembers.value = true;
    membersError.value = '';
    try {
        const result = await memberService.getClubMembers(clubId, page);
        members.value = result.data;
        memberMeta.value = result.meta;
        memberPage.value = result.meta.page;
    } catch (error) {
        members.value = [];
        membersError.value = getErrorMessage(error, 'ไม่สามารถโหลดสมาชิกของชมรมได้');
    } finally {
        isLoadingMembers.value = false;
    }
}

function changeMemberPage(page: number) {
    if (page < 1 || page > memberMeta.value.totalPages || page === memberPage.value || !club.value) return;
    void fetchMembers(club.value.id, page);
}

onMounted(() => {
    fetchClubDetail(route.params.id);
})

watch(
    () => route.params.id,
    (newId) => {
        if (newId) fetchClubDetail(newId);
    }
);
</script>

<template>
    <div class="min-h-screen bg-slate-50 text-slate-800 p-8">
        <div class="max-w-3xl mx-auto">
            <div class="mb-6 flex flex-wrap items-center justify-between gap-3">
                <button @click="router.push('/clubs')"
                    class="text-sm text-indigo-600 hover:text-indigo-800 font-medium cursor-pointer">
                ← กลับไปหน้ารายการชมรม
                </button>
                <button @click="router.push('/events')"
                    class="text-sm text-indigo-600 hover:text-indigo-800 font-medium cursor-pointer">
                    ดูกิจกรรมทั้งหมด →
                </button>
            </div>

            <!-- Loading -->
            <div v-if="isLoading" class="py-12 text-center text-slate-500">
                กำลังโหลดรายละเอียดชมรม...
            </div>

            <!-- Error / 404 -->
            <div v-else-if="errorMessage" class="p-6 bg-white border border-red-200 rounded-xl text-center">
                <p class="text-red-600 font-medium mb-4">{{ errorMessage }}</p>
                <button @click="router.push('/clubs')"
                    class="px-4 py-2 text-sm bg-slate-800 text-white rounded-lg hover:bg-slate-900 cursor-pointer">
                    กลับหน้ารวมชมรม
                </button>
            </div>

            <!-- Detail Content -->
            <div v-else-if="club" class="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-4">
                <div class="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
                    <div>
                        <h1 class="text-2xl font-bold text-slate-900">{{ club.name }}</h1>
                        <p class="text-xs text-slate-400 mt-1">
                            ID: {{ club.id }}
                            <span v-if="club.createdAt">
                                · สร้างเมื่อ {{ new Date(club.createdAt).toLocaleDateString('th-TH') }}
                            </span>
                        </p>
                    </div>
                </div>

                <div>
                    <h2 class="text-sm font-semibold text-slate-700 mb-1">คำอธิบายชมรม</h2>
                    <p class="text-slate-600 leading-relaxed whitespace-pre-line">
                        {{ club.description || 'ไม่มีคำอธิบายเพิ่มเติม' }}
                    </p>
                </div>
            </div>

            <section v-if="club" class="mt-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <div class="mb-4 flex items-center justify-between gap-3">
                    <div>
                        <h2 class="text-lg font-bold text-slate-900">กิจกรรมของชมรม</h2>
                        <p class="mt-1 text-sm text-slate-500">
                            แสดง {{ events.length }} จาก {{ totalEvents }} กิจกรรม
                        </p>
                    </div>
                    <RouterLink :to="{ name: 'events', query: { club_id: String(club.id) } }"
                        class="shrink-0 text-sm font-medium text-indigo-600 hover:text-indigo-800">
                        ดูทั้งหมด
                    </RouterLink>
                </div>
                <p v-if="eventsError" class="rounded-lg bg-red-50 p-3 text-sm text-red-700">{{ eventsError }}</p>
                <div v-else-if="events.length" class="divide-y divide-slate-100">
                    <RouterLink v-for="event in events" :key="event.id" :to="`/events/${event.id}`"
                        class="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0">
                        <span class="font-medium text-slate-800 hover:text-indigo-600">{{ event.title }}</span>
                        <span class="shrink-0 text-sm text-slate-500">{{ formatDate(event.date) }}</span>
                    </RouterLink>
                </div>
                <p v-else class="rounded-lg bg-slate-50 py-6 text-center text-sm text-slate-500">
                    ยังไม่มีกิจกรรมของชมรมนี้
                </p>
            </section>

            <section v-if="club" class="mt-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <div class="mb-4">
                    <h2 class="text-lg font-bold text-slate-900">สมาชิกชมรม</h2>
                    <p class="mt-1 text-sm text-slate-500">สมาชิกทั้งหมด {{ memberMeta.total }} คน</p>
                </div>
                <p v-if="membersError" class="rounded-lg bg-red-50 p-3 text-sm text-red-700">{{ membersError }}</p>
                <p v-else-if="isLoadingMembers" class="py-6 text-center text-sm text-slate-500">
                    กำลังโหลดรายชื่อสมาชิก...
                </p>
                <div v-else-if="members.length" class="grid gap-3 sm:grid-cols-2">
                    <div v-for="member in members" :key="member.id"
                        class="flex items-center gap-3 rounded-lg border border-slate-100 bg-slate-50 p-3">
                        <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-100 font-semibold text-indigo-700">
                            {{ member.name.charAt(0).toUpperCase() }}
                        </span>
                        <div class="min-w-0">
                            <p class="truncate font-medium text-slate-800">{{ member.name }}</p>
                            <p class="truncate text-xs text-slate-500">{{ member.email }}</p>
                        </div>
                    </div>
                </div>
                <p v-else class="rounded-lg bg-slate-50 py-6 text-center text-sm text-slate-500">
                    ยังไม่มีสมาชิกในชมรมนี้
                </p>
                <div v-if="memberMeta.totalPages > 1 && !membersError"
                    class="mt-4 flex items-center justify-between gap-3 text-sm text-slate-600">
                    <span>หน้า {{ memberPage }} / {{ memberMeta.totalPages }}</span>
                    <div class="flex gap-2">
                        <button @click="changeMemberPage(memberPage - 1)"
                            :disabled="memberPage <= 1 || isLoadingMembers"
                            class="rounded-md border border-slate-300 px-3 py-1.5 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40">
                            ก่อนหน้า
                        </button>
                        <button @click="changeMemberPage(memberPage + 1)"
                            :disabled="memberPage >= memberMeta.totalPages || isLoadingMembers"
                            class="rounded-md border border-slate-300 px-3 py-1.5 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40">
                            ถัดไป
                        </button>
                    </div>
                </div>
            </section>
        </div>
    </div>
</template>