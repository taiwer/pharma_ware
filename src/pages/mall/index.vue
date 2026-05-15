<template>
  <view class="coming-wrap">
    <image src="/static/logo.png" class="cover" mode="aspectFit" />
    <view class="title">敬请期待</view>
  </view>
</template>

<script setup>
</script>

<style scoped>
.coming-wrap {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: linear-gradient(160deg, #f8fbff, #eef4ff);
}
.cover {
  width: 220rpx;
  height: 220rpx;
  margin-bottom: 24rpx;
}
.title {
  font-size: 48rpx;
  color: #007aff;
  font-weight: 700;
}
</style>
