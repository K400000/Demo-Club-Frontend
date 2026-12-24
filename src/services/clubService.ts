import { api } from './api';
import type { Club, PaginatedResponse, CreateClubPayload, UpdateClubPayload, ClubDetailResponse } from '../types/club';

export const clubService = {
    async getClubs(page = 1, limit = 10): Promise<PaginatedResponse<Club>> {
        const response = await api.get<PaginatedResponse<Club>>('/clubs', {
            params: {page, limit},
        });
        return response.data;
    },

    async getClubById(id: number): Promise<Club> {
        const response = await api.get<ClubDetailResponse>(`/clubs/${id}`);
        return response.data.data;
    },

    async createClub(payload: CreateClubPayload): Promise<Club> {
        const response = await api.post<ClubDetailResponse>(`/clubs`, payload);
        return response.data.data;
    },

    async updateClub(id: number, payload: UpdateClubPayload): Promise<Club> {
        const response = await api.put<ClubDetailResponse>(`/clubs/${id}`, payload);
        return response.data.data;
    },

    async deleteClub(id: number): Promise<void> {
        await api.delete(`/clubs/${id}`);
    },
}