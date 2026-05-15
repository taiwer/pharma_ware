import { loginApi } from '@/api/auth';
import { useUserStore } from '@/store/user';

let booting = false;

export async function bootstrapLogin() {
    const store = useUserStore();
    if (store.token || booting) return;

    booting = true;
    try {
        // #ifdef MP-WEIXIN
        const wxData = store.openid
            ? await loginApi({ openid: store.openid })
            : await loginApi({ code: await getWxCode() });

        if (wxData.needBind) {
            store.setSession({ openid: wxData.openid });
            return;
        }
        store.setSession(wxData);
        // #endif

        // #ifndef MP-WEIXIN
        // H5: pass stable browser openid directly, never go through loginByCode
        const h5Openid = getOrCreateH5Openid();
        const h5Data = store.openid
            ? await loginApi({ openid: store.openid })
            : await loginApi({ openid: h5Openid });

        if (h5Data.needBind) {
            store.setSession({ openid: h5Data.openid });
            return;
        }
        store.setSession(h5Data);
        // #endif
    } catch (err) {
        // Keep silent here to avoid startup toast loop.
    } finally {
        booting = false;
    }
}

function getWxCode() {
    return new Promise((resolve, reject) => {
        uni.login({ success: (res) => resolve(res.code), fail: reject });
    });
}

function getOrCreateH5Openid() {
    let id = uni.getStorageSync('h5_openid');
    if (!id) {
        id = `h5_` + Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 10);
        uni.setStorageSync('h5_openid', id);
    }
    return id;
}
