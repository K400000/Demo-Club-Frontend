<script setup lang="ts">
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/authStore';
import { ref , onMounted } from 'vue';
import { clubService } from '../services/clubService';
import type { Club } from '../types/club';

const clubs = ref<Club[]>([]);
const isLoading = ref<boolean>(true);
const errorMessage = ref<string | null>(null);
const router = useRouter()
const authStore = useAuthStore();

const fetchClubs = async () => {
  isLoading.value = true;
  errorMessage.value = null;
  try {
    const result = await clubService.getClubs(1, 10);
    clubs.value = result.data;
  } catch (err: any) {
    errorMessage.value = err.response?.data?.error || 'ไม่สามารถเชื่อมต่อเซิฟเวอร์ได้';
  } finally {
    isLoading.value = false;
  }
};

async function handleLogout() {
    await authStore.logout();
    router.push('/login');
}

onMounted(() => {
  fetchClubs();
});
</script>

<template>
    <div class="flex items-center justify-between mb-6">
  <h1 class="text-2xl font-bold text-slate-900">รายการชมรม</h1>
  <div class="flex items-center gap-4">
    <span v-if="authStore.user" class="text-sm text-slate-600">
      {{ authStore.user.name }} ({{ authStore.user.role }})
    </span>
    <button
      @click="handleLogout"
      class="px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition"
    >
      ออกจากระบบ
    </button>
  </div>
</div>

  <div class="min-h-screen bg-slate-50 text-slate-800 p-8">
    <div class="max-w-4xl mx-auto">
      <header class="felx justify-between items-center mb-8">
        <h1 class="text-2xl font-bold text-slate-900">University Clubs</h1>
        <button @click="fetchClubs" class="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 text-sm font-medium cursor-pointer">
          Refresh
        </button>
      </header>
      
      <!-- State 1: Loading -->
       <div v-if="isLoading" class="text-center py-12 text-slate-500">
        กำลังโหลดข้อมูลชมรม...
       </div>

      <!-- State 2: Error -->
       <div v-else-if="errorMessage" class="p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">
        {{ errorMessage }}
       </div>

      <!-- State 3: No data in DB -->
       <div v-else-if="clubs.length === 0" class="text-center py-12 bg-white rounded-xl border-slate-200 text-slate-500">
        Not have any clubs in system
       </div>

      <!-- State 4: Show clubs list -->
       <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div v-for="club in clubs" :key="club.id" class="p-6 bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition">
            <h2 class="text-lg font-semibold text-slate-900">{{ club.name }}</h2>
            <p class="mt-2 text-sm text-slate-600">
              {{  club.description || 'ไม่มีคำอธิบายเพิ่มเติม '}}
            </p>
          </div>
      </div>
    </div>
  </div>
</template>