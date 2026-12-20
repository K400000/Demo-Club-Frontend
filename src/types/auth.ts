export interface User {
    id: number;
    name: string;
    email: string;
    role: 'ADMIN' | 'MEMBER';
    club_id: number;
}

export interface LoginPayload {
    email: string;
    password: string;
}

export interface AuthResponse {
    message: string;
    data: User;
}