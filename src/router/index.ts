import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '../stores/authStore';
import LoginView from '../views/LoginView.vue';
import ClubsView from '../views/ClubsView.vue';
import ClubDetailView from '../views/ClubDetailView.vue';
import EventsView from '../views/EventsView.vue';
import EventDetailView from '../views/EventDetailView.vue';
import RegisterView from '../views/RegisterView.vue';

const router = createRouter({
    history: createWebHistory(),
    routes: [
        {path: '/', redirect: '/clubs'},
        {path: '/login', name: 'login', component: LoginView, meta: {guestOnly: true} },
        {path: '/register', name: 'register', component: RegisterView, meta: {guestOnly: true} },
        {path: '/clubs', name: 'clubs', component: ClubsView, meta: {requiresAuth: true} },
        {path: '/clubs/:id', name: 'club-detail', component: ClubDetailView, meta: {requiresAuth: true} },
        {path: '/events', name: 'events', component: EventsView, meta: {requiresAuth: true} },
        {path: '/events/:id', name: 'event-detail', component: EventDetailView, meta: {requiresAuth: true} },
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
        return { name: 'login', query: { redirect: to.fullPath }};
    }
    if(to.meta.guestOnly && authStore.isAuthenticated) {
        return { name: 'clubs'};
    }
});

export default router;