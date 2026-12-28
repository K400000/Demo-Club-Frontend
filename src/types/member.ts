export interface Member {
    id: number;
    name: string;
    email: string;
    role: 'ADMIN' | 'MEMBER';
    club_id: number;
    clubs?: {
        name: string;
    };
}
