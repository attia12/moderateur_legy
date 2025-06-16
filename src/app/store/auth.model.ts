export interface AuthState {
    token: string | null;
    refreshToken: string | null;
    role: string | null;

}

export interface LoginResponse {
    token: string;
    refreshToken: string;
    role: string;
}
