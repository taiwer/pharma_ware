import { useUserStore } from '@/store/user';
import { ROLES } from './constants';

const roleAccessMap = {
    'pages/admin/tenant-list': [ROLES.SUPER_ADMIN],
    'pages/admin/user-list': [ROLES.TENANT_ADMIN, ROLES.SUPER_ADMIN],
    'pages/purchase/approve-list': [ROLES.TENANT_ADMIN]
};

const publicPages = ['pages/login/bind', 'pages/login/invite', 'pages/mall/index', 'pages/consult/index'];

export function getCurrentRoute() {
    const pages = getCurrentPages();
    if (!pages || !pages.length) return '';
    return pages[pages.length - 1].route;
}

export function guardCurrentPage() {
    const store = useUserStore();
    const route = getCurrentRoute();
    if (!route) return;

    if (!store.token && !publicPages.includes(route)) {
        uni.redirectTo({
            url: '/pages/login/bind',
            fail: () => {
                // Ignore duplicated redirect during startup navigation.
            }
        });
        return;
    }

    const allowRoles = roleAccessMap[route];
    if (allowRoles && !allowRoles.includes(store.currentRole)) {
        uni.showToast({ title: '无权限访问', icon: 'none' });
        uni.switchTab({ url: '/pages/home/index' });
    }
}
