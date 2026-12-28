import { api } from './api';

export interface RegisterPayload {
    name: string;
    email: string;
    password: string;
    club_id: number;
}

export const authService = {
    async register(payload: RegisterPayload): Promise<void> {
        await api.post('/auth/register', payload);
    },
};
