import { createAction, props } from '@ngrx/store';
import {LoginResponse} from "./auth.model";


export const login = createAction('[Auth] Login', props<{ email: string; password: string }>());
export const loginSuccess = createAction('[Auth] Login Success', props<LoginResponse>());
export const loginFailure = createAction('[Auth] Login Failure', props<{ error: string }>());

export const refreshToken = createAction('[Auth] Refresh Token');
export const refreshTokenSuccess = createAction('[Auth] Refresh Token Success', props<{ token: string }>());
export const refreshTokenFailure = createAction('[Auth] Refresh Token Failure');

export const logout = createAction('[Auth] Logout');
export const logoutApi = createAction('[Auth] Logout API');
export const logoutApiSuccess = createAction('[Auth] Logout API Success');
export const logoutApiFailure = createAction('[Auth] Logout API Failure', props<{ error: string }>());
