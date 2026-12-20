import { defineStore } from "pinia";
import { ref, computed } from 'vue';
import { api } from '../services/api';
import type { User, LoginPayload, AuthResponse } from '../types/auth'

export const useAuthStore = defineStore('auth', () => {
    const user = ref<User | null>(null);

    const isAuthenticated = computed(() => Boolean(user.value))
    const isAdmin = computed(() => user.value?.role == 'ADMIN');

    async function login(payload: LoginPayload) {
        const { data } = await api.post<AuthResponse>('/auth/login', payload);
        user.value = data.data;
    }
    
    async function refresh() {
        const { data } = await api.post<AuthResponse>('/auth/refresh');
        user.value = data.data;
        return data.data;
    }

    async function logout() {
        try {
            await api.post('/auth/logout');
        } finally {
            user.value = null;
        }
    }

    return {
        user,
        isAuthenticated,
        isAdmin,
        login,
        refresh,
        logout
    }
})