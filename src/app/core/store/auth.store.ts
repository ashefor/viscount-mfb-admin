import { inject } from '@angular/core';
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
    authenticationError: string  | null;
    pendingUserId: string | null;
    twoFactorSetupData:  DynamicObjectType | null;
}

export const AuthStore = signalStore({
    providedIn: 'root',
},
    withState<AuthState>({
        activating: false,
        authenticationError: null,
        pendingUserId: null,
        twoFactorSetupData: null,
    }),
    withMethods((
        store,
        service = inject(ApiService)) => {
        const activateUser = (data: {
            user_id: string;
            password: string;
            activation_code: string;
        }) => {
            patchState(store, { activating: true, authenticationError: null, pendingUserId: data.user_id });

            return service.performUserAuthentication({
                operation_type: AuthOperationType.ACTIVATE,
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
                operation_type: AuthOperationType.RESEND_ACTIVATION_CODE,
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
                operation_type: AuthOperationType.INITIATE_TWO_FACTOR,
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
                operation_type: AuthOperationType.FINAL_TWO_FACTOR,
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
                operation_type: AuthOperationType.PASSWORD_RESET_INITIAL,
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
                operation_type: AuthOperationType.PASSWORD_RESET_FINAL,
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
                operation_type: AuthOperationType.LOGIN,
                ...data
            }).pipe(
                tap({
                    next: (res) => {
                        patchState(store, { authenticationError: null, activating: false })
                    },
                    error: (err) => {
                        const errorMsg = err.error && err.error.message ? err.error.message : 'Failed to login';
                        patchState(store, { authenticationError: errorMsg, activating: false })
                        throw err;
                    }
                })
            );
        };

        const setPendingUserId = (userId: string) => {
            patchState(store, { pendingUserId: userId });
        };

        const clearPendingUserId = () => {
            patchState(store, { pendingUserId: null });
        };

        return { activateUser, resendActivationCode, setPendingUserId, clearPendingUserId, initiateTwoFactorSetup, completeTwoFactorSetup, resetPassword, completePasswordReset, login };
    }),
    withComputed((store) => ({
        isActivating: () => store.activating(),
        authenticationErrorMessage: () => store.authenticationError() || null,
    }))
)