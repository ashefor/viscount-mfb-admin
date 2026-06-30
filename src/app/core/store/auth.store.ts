import { computed, inject } from '@angular/core';
import { ApiService } from '@core/services/api.service';
import {
    signalStore,
    withState,
    withMethods,
    patchState,
    withComputed
} from '@ngrx/signals';
import { tap } from 'rxjs';
import { DynamicObjectType } from '@core/utils/types';
import { jwtDecode } from 'jwt-decode';
import { TokenEncryptionService } from '@core/services/token-encryption.service';


enum AuthOperationType {
    ACTIVATE = 'ACTIVATE',
    RESEND_ACTIVATION_CODE = 'RESEND_ACTIVATION_CODE',
    INITIATE_TWO_FACTOR = 'INITIATE_TWO_FACTOR',
    FINAL_TWO_FACTOR = 'FINAL_TWO_FACTOR',
    PASSWORD_RESET_INITIAL = 'PASSWORD_RESET_INITIAL',
    PASSWORD_RESET_FINAL = 'PASSWORD_RESET_FINAL',
    LOGIN = 'LOGIN'
}

interface AuthState {
    activating: boolean;
    authenticationError: string | null;
    pendingUserId: string | null;
    twoFactorSetupData: DynamicObjectType | null;
    accessToken: string | null;
    refreshToken: string | null;
    user: any | null;
    tokenExpiresAt: number | null;
}

const initialState: AuthState = {
    activating: false,
    authenticationError: null,
    pendingUserId: null,
    twoFactorSetupData: null,
    accessToken: null,
    refreshToken: null,
    user: null,
    tokenExpiresAt: null,
};

export const AuthStore = signalStore({
    providedIn: 'root',
},
    withState<AuthState>(initialState),
    withMethods((
        store,
        tokenEncryption = inject(TokenEncryptionService),
        service = inject(ApiService)) => {

        const handleAuthSuccess = (res: any) => {
            const { access_token, refresh_token, user } = res;
            if (access_token) {
                let exp = null;
                try {
                    const decoded: any = jwtDecode(access_token);
                    exp = decoded.exp * 1000;
                } catch {
                    exp = null;
                }

                patchState(store, {
                    accessToken: access_token,
                    refreshToken: refresh_token ?? null,
                    user: user ?? null,
                    tokenExpiresAt: exp,
                    authenticationError: null,
                    activating: false,
                });
            } else {
                patchState(store, { authenticationError: null, activating: false });
            }
        };

        const persistTokens = async () => {
            const { accessToken, refreshToken, user } = store;
            if (accessToken() && refreshToken()) {
                try {
                    const ciphertext = await tokenEncryption.encrypt({
                        accessToken: accessToken(),
                        refreshToken: refreshToken(),
                        user: user(),
                    });
                    localStorage.setItem('auth_tokens', ciphertext);
                } catch (e) {
                    console.error('Failed to persist tokens', e);
                    // Possibly clear storage to be safe
                    localStorage.removeItem('auth_tokens');
                }
            } else {
                localStorage.removeItem('auth_tokens');
            }
        };

        const loadTokens = async () => {
            const ciphertext = localStorage.getItem('auth_tokens');
            if (!ciphertext) return;
            try {
                const decrypted = await tokenEncryption.decrypt(ciphertext) as any;
                if (decrypted?.accessToken) {
                    // Re‑hydrate state
                    let exp = null;
                    try {
                        const decoded: any = jwtDecode(decrypted.accessToken);
                        exp = decoded.exp * 1000;
                    } catch { /* ignore */ }
                    patchState(store, {
                        accessToken: decrypted.accessToken,
                        refreshToken: decrypted.refreshToken ?? null,
                        user: decrypted.user ?? null,
                        tokenExpiresAt: exp,
                    });
                } else {
                    localStorage.removeItem('auth_tokens');
                }
            } catch (e) {
                console.error('Failed to load tokens', e);
                localStorage.removeItem('auth_tokens');
            }
        };


        const activateUser = (data: {
            user_id: string;
            password: string;
            activation_code: string;
        }) => {
            patchState(store, { activating: true, authenticationError: null, pendingUserId: data.user_id });

            return service.performUserAuthentication({
                action: AuthOperationType.ACTIVATE,
                ...data
            }).pipe(
                tap({
                    next: () => patchState(store, { activating: false }),
                    error: (err) => {
                        const errorMsg = err.error && err.error.message ? err.error.message : 'Failed to activate user';
                        patchState(store, { activating: false, authenticationError: errorMsg });
                        throw err;
                    }
                })
            );
        };

        const resendActivationCode = (data: { user_id: string }) => {
            patchState(store, { activating: true, authenticationError: null });
            return service.performUserAuthentication({
                action: AuthOperationType.RESEND_ACTIVATION_CODE,
                ...data
            }).pipe(
                tap({
                    next: () => patchState(store, { activating: false }),
                    error: (err) => {
                        const errorMsg = err.error && err.error.message ? err.error.message : 'Failed to resend activation code';
                        patchState(store, { activating: false, authenticationError: errorMsg });
                        throw err;
                    }
                })
            );
        };

        const initiateTwoFactorSetup = (data: { user_id: string }) => {
            patchState(store, { activating: true, authenticationError: null });

            return service.performUserAuthentication({
                action: AuthOperationType.INITIATE_TWO_FACTOR,
                ...data
            }).pipe(
                tap({
                    next: (res: any) => {
                        patchState(store, { activating: false, twoFactorSetupData: res.data });
                    },
                    error: (err) => {
                        const errorMsg = err.error && err.error.message ? err.error.message : 'Failed to initiate two-factor setup';
                        patchState(store, { activating: false, authenticationError: errorMsg });
                        throw err;
                    }
                })
            );
        };


        const completeTwoFactorSetup = (data: { user_id: string, code: string }) => {
            patchState(store, { activating: true, authenticationError: null });

            return service.performUserAuthentication({
                action: AuthOperationType.FINAL_TWO_FACTOR,
                ...data
            }).pipe(
                tap({
                    next: (res) => {
                        patchState(store, { twoFactorSetupData: null, activating: false })
                    },
                    error: (err) => {
                        const errorMsg = err.error && err.error.message ? err.error.message : 'Failed to complete two-factor setup';
                        patchState(store, { authenticationError: errorMsg, activating: false })
                        throw err;
                    }
                })
            );
        }

        const resetPassword = (data: { user_id: string }) => {
            patchState(store, { activating: true, authenticationError: null, pendingUserId: data.user_id });
            return service.performUserAuthentication({
                action: AuthOperationType.PASSWORD_RESET_INITIAL,
                ...data
            }).pipe(
                tap({
                    next: (res) => {
                        patchState(store, { activating: false })
                    },
                    error: (err) => {
                        const errorMsg = err.error && err.error.message ? err.error.message : 'Failed to initiate password reset';
                        patchState(store, { authenticationError: errorMsg, activating: false })
                        throw err;
                    }
                })
            );
        };

        const completePasswordReset = (data: { user_id: string, reset_code: string, password: string }) => {
            patchState(store, { activating: true, authenticationError: null });

            return service.performUserAuthentication({
                action: AuthOperationType.PASSWORD_RESET_FINAL,
                ...data
            }).pipe(
                tap({
                    next: () => {
                        patchState(store, { activating: false })
                    },
                    error: (err) => {
                        const errorMsg = err.error && err.error.message ? err.error.message : 'Failed to complete password reset';
                        patchState(store, { authenticationError: errorMsg, activating: false })
                        throw err;
                    }
                })
            );
        }

        const login = (data: { user_id: string, password: string, code: string }) => {
            patchState(store, { activating: true });

            return service.performUserAuthentication({
                action: AuthOperationType.LOGIN,
                ...data
            }).pipe(
                tap({
                    next: (res) => handleAuthSuccess(res),
                    error: (err) => {
                        const errorMsg = err.error && err.error.message ? err.error.message : 'Failed to login';
                        patchState(store, { authenticationError: errorMsg, activating: false })
                        throw err;
                    }
                })
            );
        };

//         const refreshToken = async () => {
//   const currentRefreshToken = store.refreshToken();
//   if (!currentRefreshToken) {
//     throw new Error('No refresh token available');
//   }

//   // Use the same ApiService (already injected)
//   const res = await lastValueFrom(
//     service.refreshToken(currentRefreshToken)  // returns Observable
//   );

//   // Process response exactly like handleAuthSuccess
//   await handleAuthSuccess(res);
//   // handleAuthSuccess already calls persistTokens internally
//   return store.accessToken(); // return the new access token
// };

        const setPendingUserId = (userId: string) => {
            patchState(store, { pendingUserId: userId });
        };

        const clearPendingUserId = () => {
            patchState(store, { pendingUserId: null });
        };

        return { activateUser, resendActivationCode, setPendingUserId, clearPendingUserId, initiateTwoFactorSetup, completeTwoFactorSetup, resetPassword, completePasswordReset, login, persistTokens, loadTokens };
    }),
    withComputed((store) => ({
        isActivating: computed(() => store.activating()),
        authenticationErrorMessage: computed(() => store.authenticationError()),
        isAuthenticated: computed(() => {
            const token = store.accessToken();
            const exp = store.tokenExpiresAt();
            return !!token && exp !== null && exp > Date.now();
        }),
        token: computed(() => store.accessToken()),
        currentUser: computed(() => store.user()),
    }))
)