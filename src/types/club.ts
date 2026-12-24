export interface Club {
    id: number;
    name: string;
    description: string | null;
    createdAt: string;
}

export interface PaginationMeta {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
}

export interface PaginatedResponse<T> {
    data: T[];
    meta: PaginationMeta;
}

export interface CreateClubPayload {
    name: string;
    description?: string | null;
}

export type UpdateClubPayload = Partial<CreateClubPayload>;

export interface ClubDetailResponse {
    message?: string;
    data: Club;
}