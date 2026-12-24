<script setup lang="ts">
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/authStore';
import { ref, onMounted, computed } from 'vue';
import { clubService } from '../services/clubService';
import type { Club, PaginationMeta, CreateClubPayload } from '../types/club';

const isAdmin = computed(() => authStore.user?.role?.toUpperCase() === 'ADMIN');
const showForm = ref(false);
const editingId = ref<number | null>(null);
const isSubmitting = ref(false);
const formError = ref('');

const form = ref<CreateClubPayload>({
  name: '',
  description: '',
});

const clubs = ref<Club[]>([]);
const isLoading = ref<boolean>(true);
const errorMessage = ref<string | null>(null);
const router = useRouter()
const authStore = useAuthStore();
const meta = ref<PaginationMeta>({
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 1,
});

function openCreateForm() {
  editingId.value = null;
  form.value = { name: '', description: '' };
  formError.value = '';
  showForm.value = true;
}

function openEditForm(club: Club) {
  editingId.value = club.id;
  form.value = {
    name: club.name,
    description: club.description ?? '',
  };
  formError.value = '';
  showForm.value = true;
}

function closeForm() {
  showForm.value = false;
  editingId.value = null;
  formError.value = '';
}

async function handleSubmit() {
  if (!form.value.name.trim()) {
    formError.value = 'กรุณากรอกชื่อชมรม'
    return;
  }

  isSubmitting.value = true;
  formError.value = '';

  try {
    const payload: CreateClubPayload = {
      name: form.value.name.trim(),
      description: form.value.description?.trim() || null,
    };

    if (editingId.value === null) {
      await clubService.createClub(payload);
      await fetchClubs(1);
    } else {
      await clubService.updateClub(editingId.value, payload);
      await fetchClubs(meta.value.page);

      closeForm();
    }
  } catch (err: any) {
    formError.value = err?.response?.data?.error || 'บันทึกข้อมูลไม่สำเร็จ กรุณาลองใหม่อีกครั้ง';
  } finally {
    isSubmitting.value = false;
  }
}

async function fetchClubs(page = 1) {
  isLoading.value = true;
  errorMessage.value = null;
  try {
    const result = await clubService.getClubs(page, meta.value.limit);
    clubs.value = result.data;
    meta.value = result.meta;
  } catch (err: any) {
    errorMessage.value = err.response?.data?.error || 'ไม่สามารถเชื่อมต่อเซิฟเวอร์ได้';
  } finally {
    isLoading.value = false;
  }
};

const deletingId = ref<number | null>(null);

async function handleDelete(club: Club) {
  const confirmed = window.confirm(`ยืนยันการลบชมรม "${club.name}" ใช่ไหม?`)
  if (!confirmed) return;

  deletingId.value = club.id;
  errorMessage.value = '';

  try {
    await clubService.deleteClub(club.id);
    const targetPage = clubs.value.length === 1 && meta.value.page > 1 ? meta.value.page - 1 : meta.value.page;
    await fetchClubs(targetPage);
  } catch (err: any) {
    err?.response?.data?.error || 'ลบชมรมไม่สำเร็จ กรุณาลองใหม่';
  } finally {
    deletingId.value = null;
  }
}

function changePage(page: number) {
  if (page < 1 || page > meta.value.totalPages || page === meta.value.page) return;
  fetchClubs(page);
}

async function handleLogout() {
  await authStore.logout();
  router.push('/login');
}

onMounted(() => {
  fetchClubs(1);
});
</script>

<template>
  <div class="min-h-screen bg-slate-50 text-slate-800 p-8">
    <div class="max-w-4xl mx-auto">
      <!-- Header ก้อนเดียว คลีนๆ -->
      <header class="flex items-center justify-between mb-8 gap-4">
        <div>
          <h1 class="text-2xl font-bold text-slate-900">รายการชมรม</h1>
          <p v-if="authStore.user" class="text-sm text-slate-600">
            {{ authStore.user.name }} ({{ authStore.user.role }})
          </p>
        </div>

        <div class="flex items-center gap-2">
          <button @click="fetchClubs(meta.page)"
            class="px-3 py-2 text-sm font-medium bg-orange-600 text-white rounded-lg hover:bg-orange-700 cursor-pointer">
            Refresh
          </button>
          <button v-if="isAdmin" @click="openCreateForm"
            class="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition cursor-pointer">
            + สร้างชมรม
          </button>
          <button @click="handleLogout"
            class="px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition cursor-pointer">
            ออกจากระบบ
          </button>
        </div>
      </header>

      <!-- State 1: Loading -->
      <div v-if="isLoading" class="text-center py-12 text-slate-500">
        กำลังโหลดข้อมูลชมรม...
      </div>

      <!-- State 2: Error -->
      <div v-else-if="errorMessage" class="p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">
        {{ errorMessage }}
      </div>

      <!-- State 3: Empty -->
      <div v-else-if="clubs.length === 0"
        class="text-center py-12 bg-white rounded-xl border border-slate-200 text-slate-500">
        ยังไม่มีข้อมูลชมรมในระบบ
      </div>

      <!-- State 4: List + Pagination -->
      <div v-else class="space-y-4">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div v-for="club in clubs" :key="club.id"
            class="p-4 bg-white border border-slate-200 rounded-lg shadow-sm flex items-start justify-between gap-4">
            <div>
              <h2 class="text-lg font-semibold text-slate-900">{{ club.name }}</h2>
              <p class="mt-1 text-sm text-slate-600">
                {{ club.description || 'ไม่มีคำอธิบายเพิ่มเติม' }}
              </p>
            </div>

            <div v-if="isAdmin" class="flex gap-2 shrink-0">
              <button @click="openEditForm(club)"
                class="px-3 py-1 text-sm border border-slate-300 rounded hover:bg-slate-50 cursor-pointer">
                แก้ไข
              </button>
              <button @click="handleDelete(club)" :disabled="deletingId === club.id"
                class="px-3 py-1 text-sm text-red-600 border border-red-200 rounded hover:bg-red-50 disabled:opacity-40 cursor-pointer">
                {{ deletingId === club.id ? 'กำลังลบ...' : 'ลบ' }}
              </button>
            </div>
          </div>
        </div>

        <!-- Pagination Controls -->
        <div class="flex items-center justify-between pt-4 text-sm text-slate-600">
          <span>ทั้งหมด {{ meta.total }} ชมรม (หน้า {{ meta.page }} / {{ meta.totalPages }})</span>
          <div class="flex gap-2">
            <button @click="changePage(meta.page - 1)" :disabled="meta.page <= 1"
              class="px-3 py-1 border rounded disabled:opacity-40">
              ก่อนหน้า
            </button>
            <button @click="changePage(meta.page + 1)" :disabled="meta.page >= meta.totalPages"
              class="px-3 py-1 border rounded disabled:opacity-40">
              ถัดไป
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Create / Edit Modal -->
    <div v-if="showForm" class="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
      <div class="bg-white rounded-xl shadow-lg w-full max-w-md p-6">
        <h2 class="text-xl font-bold text-slate-900 mb-4">
          {{ editingId === null ? 'สร้างชมรมใหม่' : 'แก้ไขข้อมูลชมรม' }}
        </h2>

        <form @submit.prevent="handleSubmit" class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">
              ชื่อชมรม
            </label>
            <input v-model="form.name" type="text" placeholder="เช่น Cyber Geek Club"
              class="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" />
          </div>

          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">
              คำอธิบาย
            </label>
            <textarea v-model="form.description" rows="3" placeholder="รายละเอียดกิจกรรมของชมรม..."
              class="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" />
          </div>

          <p v-if="formError" class="text-sm text-red-600">{{ formError }}</p>

          <div class="flex justify-end gap-2 pt-2">
            <button type="button" @click="closeForm"
              class="px-4 py-2 text-sm border border-slate-300 rounded-lg hover:bg-slate-50">
              ยกเลิก
            </button>
            <button type="submit" :disabled="isSubmitting"
              class="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg disabled:opacity-50">
              {{ isSubmitting ? 'กำลังบันทึก...' : 'บันทึก' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>
