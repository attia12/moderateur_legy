import { createFeatureSelector, createSelector } from '@ngrx/store';
import {AuthState} from "./auth.model";


export const selectAuthState = createFeatureSelector<AuthState>('auth');

export const selectToken = createSelector(selectAuthState, (state) => state.token);
export const selectRefreshToken = createSelector(selectAuthState, (state) => state.refreshToken);
export const selectRole = createSelector(selectAuthState, (state) => state.role);

