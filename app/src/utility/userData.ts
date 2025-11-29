export type UserData = {
    id: string;
    name: string;
    email: string;
    app_metadata: {
        provider: string;
        userrole: 'admin' | 'customer' | 'photographer' | null | undefined;
        claims_admin: boolean | undefined;
    };
}