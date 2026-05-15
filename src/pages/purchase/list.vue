<template>
  <view class="page">
    <view v-if="list.length === 0 && !loading" class="empty">暂无申请记录</view>
    <view v-for="item in list" :key="item.request_id" class="card item" @click="open(item)">
      <view class="top">
        <text class="name">{{ item.name }}</text>
        <text class="tag" :class="item.status">{{ statusText(item.status) }}</text>
      </view>
      <view class="meta">数量：{{ item.quantity || '-' }} | 位置：{{ item.location || '-' }}</view>
      <view class="meta">创建时间：{{ item.created_at }}</view>
    </view>
    <view v-if="hasMore" class="more" @click="loadMore">加载更多</view>
    <view v-else-if="list.length > 0" class="no-more">没有更多了</view>
  </view>
</template>

<script setup>
import { ref } from 'vue';
import { onShow } from '@dcloudio/uni-app';
import { STATUS_TEXT } from '@/utils/constants';
import { purchaseMyListApi } from '@/api/purchase';

const list = ref([]);
const pageNo = ref(1);
const pageSize = 10;
const hasMore = ref(false);
const loading = ref(false);

const statusText = (status) => STATUS_TEXT[status] || status;

const loadData = async (reset = false) => {
  if (loading.value) return;
  loading.value = true;
  try {
    const page = reset ? 1 : pageNo.value;
    const rows = await purchaseMyListApi({ pageNo: page, pageSize });
    if (reset) list.value = rows;
    else list.value = [...list.value, ...rows];
    pageNo.value = page + 1;
    hasMore.value = rows.length === pageSize;
  } finally {
    loading.value = false;
  }
};

onShow(() => loadData(true));

const loadMore = () => loadData(false);
const open = (item) => uni.navigateTo({ url: `/pages/purchase/detail?id=${item.request_id}` });
</script>

<style scoped>
.page {
  padding: 24rpx;
}
.item .top {
  display: flex;
  justify-content: space-between;
  margin-bottom: 10rpx;
}
.name {
  font-weight: 700;
}
.tag {
  padding: 4rpx 12rpx;
  border-radius: 999rpx;
  background: #eef2ff;
  color: #4b5cc4;
}
.tag.rejected {
  background: #fff1f0;
  color: #ff4d4f;
}
.tag.completed {
  background: #e8fff1;
  color: #28c76f;
}
.meta {
  color: #666;
  font-size: 24rpx;
  margin-top: 8rpx;
}
.more {
  text-align: center;
  color: #007aff;
  padding: 20rpx;
}
.no-more {
  text-align: center;
  color: #999;
  font-size: 24rpx;
  padding: 20rpx;
}
.empty {
  text-align: center;
  color: #999;
  font-size: 28rpx;
  padding: 80rpx 0;
}
</style>
