<template>
  <view class="coming-wrap">
    <view class="icon-wrap">
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" width="180" height="180">
        <rect x="6" y="6" width="56" height="44" rx="10" fill="#28c76f" opacity="0.12"/>
        <rect x="6" y="6" width="56" height="44" rx="10" fill="none" stroke="#28c76f" stroke-width="4"/>
        <polygon points="10,50 26,50 10,68" fill="#28c76f" opacity="0.75"/>
        <line x1="18" y1="22" x2="50" y2="22" stroke="#28c76f" stroke-width="4" stroke-linecap="round"/>
        <line x1="18" y1="34" x2="42" y2="34" stroke="#28c76f" stroke-width="4" stroke-linecap="round"/>
      </svg>
    </view>
    <view class="title">资讯</view>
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
  background: linear-gradient(160deg, #f5fff6, #e9fff0);
  box-sizing: border-box;
  padding-bottom: 120rpx;
}
.icon-wrap {
  margin-bottom: 32rpx;
}
.title {
  font-size: 48rpx;
  color: #28c76f;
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
