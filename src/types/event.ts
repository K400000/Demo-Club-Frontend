import type { PaginationMeta } from './club';

export interface Event {
    id: number;
    title: string;
    date: string;
    club_id: number;
    club_name?: string;
}

export interface EventPayload {
    club_id: number;
    title: string;
    date: string;
}

export interface ClubEventsResponse {
    club: string;
    totalEvents: number;
    events: Event[];
    meta: PaginationMeta;
}
