<template>
  <view class="page">
    <view v-for="item in list" :key="item.request_id" class="card" @click="open(item)">
      <view class="top">
        <text>{{ item.name }}</text>
        <text class="pending">待审批</text>
      </view>
      <view class="meta">申请人：{{ item.real_name || '-' }}，数量：{{ item.quantity || '-' }}</view>
      <view class="meta">创建时间：{{ item.created_at }}</view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue';
import { onShow } from '@dcloudio/uni-app';
import { purchaseMyListApi } from '@/api/purchase';

const list = ref([]);

onShow(async () => {
  const rows = await purchaseMyListApi({ pageNo: 1, pageSize: 200 });
  list.value = rows.filter((x) => x.status === 'pending');
});

const open = (item) => uni.navigateTo({ url: `/pages/purchase/detail?id=${item.request_id}` });
</script>

<style scoped>
.page {
  padding: 24rpx;
}
.top {
  display: flex;
  justify-content: space-between;
  margin-bottom: 10rpx;
}
.pending {
  color: #ff9f43;
}
.meta {
  color: #666;
  margin-top: 8rpx;
  font-size: 24rpx;
}
</style>
