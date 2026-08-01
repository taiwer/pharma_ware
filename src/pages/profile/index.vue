<template>
  <view class="page">
    <view class="card profile-top">
      <image :src="userInfo?.avatar_url || '/static/logo.png'" class="avatar" />
      <view class="info">
        <view class="name-row">
          <text class="name">{{ userInfo?.real_name || '未绑定用户' }}</text>
          <text class="role">{{ roleText }}</text>
        </view>
        <view class="phone">{{ userInfo?.phone || '-' }}</view>
        <view v-if="tenantInfo?.tenant_name" class="phone">所属租户：{{ tenantInfo.tenant_name }}</view>
        <view v-if="tenantInfo?.invite_code" class="phone" @click="copyInviteCode">
          用户邀请码：{{ tenantInfo.invite_code }} <text style="color:#007aff;margin-left:10rpx;">复制</text>
        </view>
      </view>
    </view>

    <view class="card">
      <view v-for="item in menus" :key="item.title" class="menu-item" @click="go(item.url)">
        <text>{{ item.title }}</text>
        <text class="arrow">›</text>
      </view>
    </view>

    <button class="logout" @click="logout">退出登录</button>

    <!-- 修改昵称弹窗 -->
    <uni-popup ref="editNamePopup" type="dialog">
      <uni-popup-dialog
        mode="input"
        title="修改用户昵称"
        :value="editNameValue"
        placeholder="请输入新昵称"
        @confirm="onEditNameConfirm"
      ></uni-popup-dialog>
    </uni-popup>

    <view class="footer-support">上海本旭生物提供技术支持</view>
  </view>
</template>

<script setup>
import { computed, ref } from 'vue';
import { useUserStore } from '@/store/user';
import { ROLE_TEXT, ROLES } from '@/utils/constants';
import { userUpdateProfileApi } from '@/api/user';

const store = useUserStore();
const userInfo = computed(() => store.userInfo);
const tenantInfo = computed(() => store.tenantInfo);

const roleText = computed(() => ROLE_TEXT[store.currentRole] || '游客');

const menus = computed(() => {
  if (store.currentRole === ROLES.SUPER_ADMIN) {
    return [{ title: '租户管理', url: '/pages/admin/tenant-list' }];
  }
  if (store.currentRole === ROLES.TENANT_ADMIN) {
    return [
      { title: '用户管理', url: '/pages/admin/user-list' },
      { title: '采购审批', url: '/pages/purchase/approve-list' },
      { title: '修改昵称', url: 'action:edit_name' },
      { title: '我的申请记录', url: '/pages/purchase/list' }
    ];
  }
  return [
    { title: '修改昵称', url: 'action:edit_name' },
    { title: '我的申请记录', url: '/pages/purchase/list' }
  ];
});

const editNamePopup = ref(null);
const editNameValue = ref('');

const go = (url) => {
  if (url === '/pages/profile/index') return;
  if (url === 'action:edit_name') {
    editNameValue.value = store.userInfo?.real_name || '';
    editNamePopup.value.open();
    return;
  }
  uni.navigateTo({ url });
};

const onEditNameConfirm = async (val) => {
  if (!val || !val.trim()) {
    uni.showToast({ title: '昵称不能为空', icon: 'none' });
    return;
  }
  await userUpdateProfileApi({ real_name: val.trim() });
  
  // 更新本地缓存和store
  const updatedUserInfo = { ...store.userInfo, real_name: val.trim() };
  store.setSession({
    token: store.token,
    userInfo: updatedUserInfo,
    tenantInfo: store.tenantInfo,
    currentRole: store.currentRole,
    openid: store.openid
  });
  
  uni.showToast({ title: '修改成功', icon: 'success' });
  editNamePopup.value.close();
};

const copyInviteCode = () => {
  if (!tenantInfo.value?.invite_code) return;
  uni.setClipboardData({
    data: tenantInfo.value.invite_code,
    success: () => {
      uni.showToast({ title: '已复制邀请码', icon: 'success' });
    }
  });
};

const logout = () => {
  store.clearSession();
  uni.redirectTo({ url: '/pages/login/bind' });
};
</script>

<style scoped>
.page {
  padding: 24rpx;
  padding-bottom: 120rpx;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
}
.footer-support {
  position: fixed;
  bottom: 40rpx;
  left: 0;
  width: 100%;
  text-align: center;
  font-size: 24rpx;
  color: #c0c0c0;
  letter-spacing: 1rpx;
  pointer-events: none;
  z-index: 10;
}
.profile-top {
  display: flex;
  align-items: center;
}
.avatar {
  width: 108rpx;
  height: 108rpx;
  border-radius: 50%;
  margin-right: 20rpx;
}
.name-row {
  display: flex;
  align-items: center;
  gap: 12rpx;
}
.name {
  font-size: 34rpx;
  font-weight: 600;
}
.role {
  background: #ecf5ff;
  color: #007aff;
  padding: 4rpx 12rpx;
  border-radius: 999rpx;
  font-size: 22rpx;
}
.phone {
  margin-top: 8rpx;
  color: #666;
}
.menu-item {
  display: flex;
  justify-content: space-between;
  padding: 22rpx 0;
  border-bottom: 1rpx solid #f0f2f6;
}
.menu-item:last-child {
  border-bottom: none;
}
.arrow {
  color: #bbb;
  font-size: 32rpx;
}
.logout {
  margin-top: 40rpx;
  background: #fff;
  color: #ff4d4f;
  border: 1rpx solid #ffd6d9;
}
</style>
