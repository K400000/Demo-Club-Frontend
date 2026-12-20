import { api } from './api';
import type { Club, PaginatedResponse } from '../types/club';

export const clubService = {
    async getClubs(page = 1, limit = 10): Promise<PaginatedResponse<Club>> {
        const response = await api.get<PaginatedResponse<Club>>('/clubs', {
            params: {page, limit},
        });
        return response.data;
    }
}