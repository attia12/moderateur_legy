import {ActionReducer, createReducer, on} from '@ngrx/store';
import {AuthState} from "./auth.model";
import * as AuthActions from './auth.actions';

export const initialAuthState: AuthState = {
    token: localStorage.getItem('accessToken'),
    refreshToken: localStorage.getItem('refreshToken'),
    role: localStorage.getItem('role') || null,
};
export function clearStateMetaReducer(reducer) {
    return function(state, action) {
        if (action.type === '[Auth] Logout') {
            return reducer(undefined, action);
        }
        return reducer(state, action);
    };
}


export const authReducer = createReducer(
    initialAuthState,
    on(AuthActions.loginSuccess, (state, { token, refreshToken, role }) => {

        localStorage.setItem('accessToken', token);
        localStorage.setItem('refreshToken', refreshToken);
        localStorage.setItem('role', role);

        return { ...state, token, refreshToken, role };
    }),
    on(AuthActions.refreshTokenSuccess, (state, { token }) => {
        localStorage.setItem('accessToken', token);
        return { ...state, token };
    }),
    on(AuthActions.logout, () => {
            localStorage.removeItem('accessToken');
            localStorage.removeItem('refreshToken');
            localStorage.removeItem('role');
            //return initialAuthState;
        return {
            token: null,
            refreshToken: null,
            role: null
        }
    }


    )
);
