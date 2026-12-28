import { api } from './api';
import type { PaginatedResponse } from '../types/club';
import type { Member } from '../types/member';

export const memberService = {
    async getClubMembers(clubId: number, page = 1, limit = 10): Promise<PaginatedResponse<Member>> {
        const response = await api.get<PaginatedResponse<Member>>('/members', {
            params: { club_id: clubId, page, limit, sort: 'name', order: 'asc' },
        });
        return response.data;
    },
};
