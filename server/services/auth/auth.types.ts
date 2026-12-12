export interface Session {
    readonly id: string
    readonly userId: string
    readonly expiresAt: Date
}

export type SessionResult = { session: Session; user: User }

type Handler = (request: Request) => Promise<Response>
export type AuthHandler = {
    GET: Handler
    POST: Handler
    PATCH: Handler
    PUT: Handler
    DELETE: Handler
}

export type SignInOptions = {
    email: string,
    password: string
}

export type SignUpOptions = {
    name: string
    email: string
    password: string
}

export type User = {
    id: string;
    createdAt: Date;
    updatedAt: Date;
    email: string;
    emailVerified: boolean;
    name: string;
    image?: string | null | undefined;
}

export type SignInResult = {
    redirect: boolean;
    token: string;
    url?: string | undefined;
    user: User;
}

export type SignUpResult = {
    token: string | null;
    user: User;
}

export type UpdateProfileOptions = { name: string; image: string | null }
