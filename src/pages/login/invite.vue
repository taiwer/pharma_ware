<template>
  <view class="page">
    <view class="card">
      <view class="title">邀请码绑定</view>
      <view class="line">邀请码：{{ code }}</view>
      <view class="line">角色：{{ roleText || '-' }}</view>
      <view class="line">租户：{{ tenantName || '-' }}</view>
      <button class="primary-btn" @click="toBind">前往绑定手机号</button>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import { ROLE_TEXT } from '@/utils/constants';

const code = ref('');
const roleText = ref('');
const tenantName = ref('');

onLoad((query) => {
  code.value = query.code || '';
  roleText.value = ROLE_TEXT[query.role] || '';
  tenantName.value = query.tenant_name || '';
});

const toBind = () => {
  uni.redirectTo({ url: `/pages/login/bind?invite_code=${code.value}` });
};
</script>

<style scoped>
.page {
  padding: 24rpx;
}
.title {
  font-size: 34rpx;
  font-weight: 700;
  margin-bottom: 18rpx;
}
.line {
  margin-bottom: 16rpx;
}
</style>
