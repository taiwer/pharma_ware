<template>
  <view class="page">
    <view class="card invite">
      <button class="primary-btn" @click="genInvite">生成普通用户邀请码</button>
    </view>

    <view v-for="item in list" :key="item.user_id" class="card">
      <view class="name">{{ item.real_name || '-' }}（{{ item.role }}）</view>
      <view class="meta">手机号：{{ item.phone || '-' }}</view>
      <view class="meta">绑定时间：{{ item.bind_at || '-' }}</view>
      <view class="meta">状态：{{ item.status === 1 ? '启用' : '停用' }}</view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue';
import { onShow } from '@dcloudio/uni-app';
import { userListApi } from '@/api/user';
import { inviteGenerateApi } from '@/api/invite';

const list = ref([]);

const load = async () => {
  list.value = await userListApi();
};

onShow(load);

const genInvite = async () => {
  const data = await inviteGenerateApi({ role: 'regular_user' });
  uni.showModal({
    title: '邀请码已生成',
    content: `邀请码：${data.invite_code}\n链接：${data.invite_link}`,
    showCancel: false
  });
};
</script>

<style scoped>
.page {
  padding: 24rpx;
}
.name {
  font-weight: 700;
  margin-bottom: 10rpx;
}
.meta {
  color: #666;
  margin-top: 6rpx;
  font-size: 24rpx;
}
.invite {
  margin-bottom: 20rpx;
}
</style>
