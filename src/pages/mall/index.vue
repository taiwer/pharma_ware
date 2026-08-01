<template>
  <view class="coming-wrap">
    <view class="icon-wrap">
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" width="180" height="180">
        <rect x="10" y="28" width="60" height="44" rx="8" fill="#007AFF" opacity="0.12"/>
        <rect x="10" y="28" width="60" height="44" rx="8" fill="none" stroke="#007AFF" stroke-width="4"/>
        <path d="M28 28 C28 16 52 16 52 28" fill="none" stroke="#007AFF" stroke-width="4" stroke-linecap="round"/>
        <circle cx="29" cy="28" r="3" fill="#007AFF"/>
        <circle cx="51" cy="28" r="3" fill="#007AFF"/>
      </svg>
    </view>
    <view class="title">商城</view>
    <view class="sub">敬请期待</view>
    <view class="footer-support">上海本旭生物提供技术支持</view>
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
  box-sizing: border-box;
  padding-bottom: 120rpx;
}
.icon-wrap {
  margin-bottom: 32rpx;
}
.title {
  font-size: 48rpx;
  color: #007aff;
  font-weight: 700;
  margin-bottom: 12rpx;
}
.sub {
  font-size: 28rpx;
  color: #8C8C9E;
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
</style>
