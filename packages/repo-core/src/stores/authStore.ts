/**
 * 认证状态管理
 * 支持多服务 token 管理
 */
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';

export interface AuthToken {
    type: "token"
    token: string;
}

export type AuthInfo = AuthToken;

interface AuthState {
    auth_data: Record<string, AuthInfo>; // 支持多个服务的认证
}

interface AuthActions {
    setAuth: (service: string, auth_info: AuthToken) => void;
    getAuth: (service: string) => string | null;
    deleteAuth: (service: string) => void;
    deleteAllAuth: () => void;
    checkAuth: (service: string) => boolean;
}

const initialState: AuthState = {
    auth_data: {}
};

// 使用 persist 中间件来持久化认证数据到 localStorage
const useAuthStore = create<AuthState & AuthActions>()(
    persist(
        immer((set, get) => ({
            ...initialState,

            setAuth: (service, auth_info) => {
                set((state) => {
                    state.auth_data[service] = auth_info;
                });
            },

            getAuth: (service) => {
                const authInfo = get().auth_data[service];
                if (!authInfo) return null;
                return authInfo.token;
            },

            deleteAuth: (service) => {
                set((state) => {
                    delete state.auth_data[service];
                });
            },

            deleteAllAuth: () => {
                set((state) => {
                    state.auth_data = {};
                });
            },

            checkAuth: (service) => {
                const token = get().getAuth(service);
                return token !== null;
            },
        })),
        {
            name: 'auth-storage', // localStorage key
            partialize: (state) => ({
                auth_data: state.auth_data,
            }),
        }
    )
);

/**
 * 便捷的认证 Hook
 * 
 * 注意：使用 selector 直接订阅 store 状态以避免 React Compiler 缓存问题
 * React Compiler 会自动 memoize 函数返回值，通过 selector 订阅确保状态变化能触发重新渲染。
 */
export function useAuth() {
    // 分别订阅状态和 actions，避免 React Compiler 缓存问题
    const authData = useAuthStore((state) => state.auth_data);
    const setAuth = useAuthStore((state) => state.setAuth);
    const getAuth = useAuthStore((state) => state.getAuth);
    const deleteAuth = useAuthStore((state) => state.deleteAuth);
    const deleteAllAuth = useAuthStore((state) => state.deleteAllAuth);
    const checkAuth = useAuthStore((state) => state.checkAuth);

    return {
        authData,
        setAuth,
        getAuth,
        deleteAuth,
        deleteAllAuth,
        checkAuth,
    };
}



