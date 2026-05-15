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
      </view>
    </view>

    <view class="card">
      <view v-for="item in menus" :key="item.title" class="menu-item" @click="go(item.url)">
        <text>{{ item.title }}</text>
        <text class="arrow">›</text>
      </view>
    </view>

    <button class="logout" @click="logout">退出登录</button>
  </view>
</template>

<script setup>
import { computed } from 'vue';
import { useUserStore } from '@/store/user';
import { ROLE_TEXT, ROLES } from '@/utils/constants';

const store = useUserStore();
const userInfo = computed(() => store.userInfo);

const roleText = computed(() => ROLE_TEXT[store.currentRole] || '游客');

const menus = computed(() => {
  if (store.currentRole === ROLES.SUPER_ADMIN) {
    return [{ title: '租户管理', url: '/pages/admin/tenant-list' }];
  }
  if (store.currentRole === ROLES.TENANT_ADMIN) {
    return [
      { title: '用户管理', url: '/pages/admin/user-list' },
      { title: '采购审批', url: '/pages/purchase/approve-list' },
      { title: '我的申请记录', url: '/pages/purchase/list' }
    ];
  }
  return [
    { title: '个人信息', url: '/pages/profile/index' },
    { title: '我的申请记录', url: '/pages/purchase/list' }
  ];
});

const go = (url) => {
  if (url === '/pages/profile/index') return;
  uni.navigateTo({ url });
};

const logout = () => {
  store.clearSession();
  uni.redirectTo({ url: '/pages/login/bind' });
};
</script>

<style scoped>
.page {
  padding: 24rpx;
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
