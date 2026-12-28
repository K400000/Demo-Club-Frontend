import { api } from './api';
import type { PaginatedResponse } from '../types/club';
import type { ClubEventsResponse, Event, EventPayload } from '../types/event';

export const eventService = {
    async getEvents(page = 1, limit = 10, search = '', clubId?: number): Promise<PaginatedResponse<Event>> {
        const response = await api.get<PaginatedResponse<Event>>('/events', {
            params: {
                page,
                limit,
                ...(search.trim() ? { search: search.trim() } : {}),
                ...(clubId ? { club_id: clubId } : {}),
            },
        });
        return response.data;
    },

    async getEventById(id: number): Promise<Event> {
        const response = await api.get<Event>(`/events/${id}`);
        return response.data;
    },

    async getClubEvents(id: number, page = 1, limit = 10): Promise<ClubEventsResponse> {
        const response = await api.get<ClubEventsResponse>(`/clubs/${id}/events`, {
            params: { page, limit },
        });
        return response.data;
    },

    async createEvent(payload: EventPayload): Promise<Event> {
        const response = await api.post<Event>('/events', payload);
        return response.data;
    },

    async updateEvent(id: number, payload: EventPayload): Promise<Event> {
        const response = await api.put<Event>(`/events/${id}`, payload);
        return response.data;
    },

    async deleteEvent(id: number): Promise<void> {
        await api.delete(`/events/${id}`);
    },

    async registerForEvent(id: number): Promise<void> {
        await api.post(`/events/${id}/register`);
    },
};
