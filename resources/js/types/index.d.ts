export interface User {
    id: number;
    name: string;
    email: string;
    email_verified_at: string;
    role: Role[];
}

export interface Role {
    id: number;
    title: string;
    created_at?: string;
    pivot?: {
        user_id: number;
        role_id: number;
    };
}

export type PageProps<T extends Record<string, unknown> = Record<string, unknown>> = T & {
    auth: {
        user: User;
        token: string;
    };
};
