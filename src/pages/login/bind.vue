<template>
  <view class="page">
    <view class="card">
      <view class="title">账号绑定</view>
      <view class="field">
        <view class="label">手机号</view>
        <view class="phone-row">
          <input
            v-model="form.phone"
            class="input"
            type="number"
            maxlength="11"
            placeholder="请输入手机号"
            @blur="onPhoneBlur"
          />
          <view v-if="phoneChecking" class="check-hint">查询中…</view>
          <view v-else-if="phoneExists === true" class="check-hint exists">已注册</view>
          <view v-else-if="phoneExists === false" class="check-hint new">新用户</view>
        </view>
      </view>
      <view v-if="phoneExists !== true" class="field">
        <view class="label">邀请码</view>
        <input 
          v-model="form.invite_code" 
          class="input" 
          placeholder="请输入邀请码"
          :disabled="hasKnownCode"
        />
      </view>
      <button class="primary-btn" @click="onSubmit">
        {{ phoneExists === true ? '直接登录' : '确认绑定' }}
      </button>
    </view>
  </view>
</template>

<script setup>
import { reactive, ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import { bindApi, loginApi, checkPhoneApi } from '@/api/auth';
import { useUserStore } from '@/store/user';

const store = useUserStore();

const form = reactive({
  phone: '',
  invite_code: ''
});

const phoneExists = ref(null);   // null=未查询, true=已存在, false=新用户
const phoneChecking = ref(false);
const hasKnownCode = ref(false);

onLoad((query) => {
  if (query.invite_code) {
    form.invite_code = query.invite_code;
    hasKnownCode.value = true;
  }
});

const onPhoneBlur = async () => {
  if (form.phone.length !== 11) {
    phoneExists.value = null;
    return;
  }
  phoneChecking.value = true;
  try {
    const data = await checkPhoneApi({ phone: form.phone });
    phoneExists.value = data.exists === true;
  } catch {
    phoneExists.value = null;
  } finally {
    phoneChecking.value = false;
  }
};

const onSubmit = async () => {
  try {
    if (!form.phone || form.phone.length !== 11) {
      uni.showToast({ title: '请输入正确的手机号', icon: 'none' });
      return;
    }

    // If blur check hasn't run yet (user didn't tap away), run it now before validating
    if (phoneExists.value === null && !phoneChecking.value) {
      await onPhoneBlur();
    }

    if (phoneExists.value !== true && !form.invite_code) {
      uni.showToast({ title: '请输入邀请码', icon: 'none' });
      return;
    }

    let openid = store.openid;
    if (!openid) {
      const loginData = await recoverOpenid();
      if (loginData?.openid) {
        openid = loginData.openid;
        store.setSession({ openid });
      }
    }

    if (!openid) {
      uni.showToast({ title: '获取 openid 失败，请刷新重试', icon: 'none' });
      return;
    }

    const payload = { phone: form.phone, openid };
    if (phoneExists.value !== true) {
      payload.invite_code = form.invite_code;
    }

    const data = await bindApi(payload);
    store.setSession(data);
    const msg = phoneExists.value === true ? '登录成功' : '绑定成功';
    uni.showToast({ title: msg, icon: 'success' });
    uni.switchTab({ url: '/pages/home/index' });
  } catch (err) {
    // validation or api errors handled centrally
  }
};

const recoverOpenid = async () => {
  // #ifdef MP-WEIXIN
  const code = await new Promise((resolve, reject) => {
    uni.login({
      success: (res) => resolve(res.code || ''),
      fail: reject
    });
  });
  return loginApi({ code });
  // #endif

  // #ifndef MP-WEIXIN
  // H5: use the same stable openid key as session.js
  let id = uni.getStorageSync('h5_openid');
  if (!id) {
    id = `h5_` + Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 10);
    uni.setStorageSync('h5_openid', id);
  }
  return loginApi({ openid: id });
  // #endif
};
</script>

<style scoped>
.page {
  padding: 24rpx;
}
.title {
  font-size: 36rpx;
  font-weight: 700;
  margin-bottom: 20rpx;
}
.field {
  margin-bottom: 20rpx;
}
.label {
  margin-bottom: 10rpx;
  color: #333;
}
.phone-row {
  display: flex;
  align-items: center;
  gap: 16rpx;
}
.phone-row .input {
  flex: 1;
}
.check-hint {
  font-size: 24rpx;
  color: #999;
  white-space: nowrap;
}
.check-hint.exists {
  color: #67c23a;
}
.check-hint.new {
  color: #e6a23c;
}
.input {
  height: 76rpx;
  border: 1rpx solid #dcdfe6;
  border-radius: 12rpx;
  padding: 0 20rpx;
  background: #fff;
}
</style>
