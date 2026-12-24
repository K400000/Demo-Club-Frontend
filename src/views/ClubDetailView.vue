<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { clubService } from '../services/clubService';
import type { Club } from '../types/club';

const route = useRoute();
const router = useRouter();

const club = ref<Club | null>(null);
const isLoading = ref(false);
const errorMessage = ref('');

async function fetchClubDetail(rawId: string | string[]) {
    const id = Number(rawId);

    if (!Number.isInteger(id) || id <= 0) {
        club.value = null;
        errorMessage.value = 'รหัสชมรมไม่ถูกต้อง';
        return;
    }

    isLoading.value = true;
    errorMessage.value = '';

    try {
        club.value = await clubService.getClubById(id);
    } catch (err: any) {
        club.value = null;
        if (err?.response?.status === 404) {
            errorMessage.value = 'ไม่พบชมรมนี้ในระบบ';
        } else {
            errorMessage.value = err?.response?.data?.error || 'ไม่สามารถโหลดข้อมูลชมรมได้';
        }
    } finally {
        isLoading.value = false;
    }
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
            <button @click="router.push('/clubs')"
                class="mb-6 text-sm text-indigo-600 hover:text-indigo-800 font-medium cursor-pointer">
                ← กลับไปหน้ารายการชมรม
            </button>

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
        </div>
    </div>
</template>