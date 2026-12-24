import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '../stores/authStore';
import LoginView from '../views/LoginView.vue';
import ClubsView from '../views/ClubsView.vue';
import ClubDetailView from '../views/ClubDetailView.vue';

const router = createRouter({
    history: createWebHistory(),
    routes: [
        {path: '/', redirect: '/clubs'},
        {path: '/login', name: 'login', component: LoginView, meta: {guestOnly: true} },
        {path: '/clubs', name: 'clubs', component: ClubsView, meta: {requiresAuth: true} },
        {path: '/clubs/:id', name: 'club-detail', component: ClubDetailView, meta: {requiresAuth: true} },
    ]
})

router.beforeEach(async (to) => {
    const authStore = useAuthStore();

    if(!authStore.isAuthenticated) {
        try {
            await authStore.refresh();
        } catch {
        }
    }

    if(to.meta.requiresAuth && !authStore.isAuthenticated) {
        return { name: 'login'};
    }
    if(to.meta.guestOnly && authStore.isAuthenticated) {
        return { name: 'clubs'};
    }
});

export default router;