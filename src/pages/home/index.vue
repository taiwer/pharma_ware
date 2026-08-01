<template>
  <view class="page">
    <view class="brand-header">
      <text class="brand-name">进出库管理系统</text>
    </view>
    <view class="card">
      <view class="search-row">
        <input
          v-model="keyword"
          class="search-input"
          confirm-type="search"
          placeholder="搜索商品名/货号/英文名"
          @confirm="onSearch"
        />
        <button class="primary-btn search-btn" size="mini" @click="onSearch">搜索</button>
      </view>
    </view>

    <view v-if="goodsList.length" class="card">
      <view v-for="item in goodsList" :key="item.goods_id" class="goods-item" @click="openGoods(item)">
        <view class="goods-header">
          <text class="name">{{ item.name }}</text>
          <text class="stock-badge" :class="item.total_quantity > 0 ? 'in-stock' : 'out-stock'">
            库存 {{ item.total_quantity }}
          </text>
        </view>
        <view v-if="item.english_name" class="meta">英文名：{{ item.english_name }}</view>
        <view v-if="item.manufacturer" class="meta">厂家：{{ item.manufacturer }}</view>
        <view v-if="item.item_number" class="meta">货号：{{ item.item_number }}</view>
        <view v-if="item.specification" class="meta">规格：{{ item.specification }}</view>
        <view v-if="item.locations" class="meta">位置：{{ item.locations }}</view>
        <view class="meta tap-hint">点击查看详情</view>
      </view>
    </view>
    <view v-else-if="searched" class="card empty-tip">未找到相关商品</view>

    <view class="action-panel">
      <button class="primary-btn large-btn" @click="go('/pages/purchase/request')">采购申请</button>
      <view class="row">
        <button class="primary-btn half-btn" @click="go('/pages/inbound/register')">入库登记</button>
        <button class="warn-btn half-btn" @click="go('/pages/outbound/register')">出库登记</button>
      </view>
      <button class="grey-btn large-btn" style="margin-top:20rpx" @click="viewAll">查看所有商品</button>
    </view>

    <!-- 商品详情弹窗 -->
    <view v-if="detailItem" class="modal-mask" @click.self="detailItem = null">
      <view class="modal-box">
        <view class="modal-title">{{ detailItem.name }}</view>
        <view class="modal-body">
          <view class="drow">
            <text class="dk">商品编号</text><text class="dv">{{ detailItem.goods_id }}</text>
          </view>
          <view v-if="detailItem.english_name" class="drow">
            <text class="dk">英文名</text><text class="dv">{{ detailItem.english_name }}</text>
          </view>
          <view v-if="detailItem.abbreviation" class="drow">
            <text class="dk">缩写名</text><text class="dv">{{ detailItem.abbreviation }}</text>
          </view>
          <view v-if="detailItem.manufacturer" class="drow">
            <text class="dk">厂家</text><text class="dv">{{ detailItem.manufacturer }}</text>
          </view>
          <view v-if="detailItem.item_number" class="drow">
            <text class="dk">货号</text><text class="dv">{{ detailItem.item_number }}</text>
          </view>
          <view v-if="detailItem.specification" class="drow">
            <text class="dk">规格</text><text class="dv">{{ detailItem.specification }}</text>
          </view>
          <view v-if="detailItem.category" class="drow">
            <text class="dk">分类</text><text class="dv">{{ detailItem.category }}</text>
          </view>
          <view class="drow">
            <text class="dk">总库存</text>
            <text class="dv" :style="detailItem.total_quantity > 0 ? 'color:#28c76f' : 'color:#ff4d4f'">
              {{ detailItem.total_quantity }}
            </text>
          </view>
          <view v-if="detailItem.locations" class="drow">
            <text class="dk">库存位置</text><text class="dv">{{ detailItem.locations }}</text>
          </view>
          <view v-if="detailItem.created_at" class="drow">
            <text class="dk">创建时间</text><text class="dv">{{ formatTime(detailItem.created_at) }}</text>
          </view>
          <view v-if="detailItem.updated_at" class="drow">
            <text class="dk">更新时间</text><text class="dv">{{ formatTime(detailItem.updated_at) }}</text>
          </view>
        </view>
        <view class="modal-actions">
          <button class="primary-btn ma-btn" @click="goWithGoods('/pages/inbound/register', detailItem)">入库登记</button>
          <button class="warn-btn ma-btn" @click="goWithGoods('/pages/outbound/register', detailItem)">出库登记</button>
        </view>
        <button class="close-btn" @click="detailItem = null">关闭</button>
      </view>
    </view>

    <view class="footer-support">上海本旭生物提供技术支持</view>
    <view class="placeholder" />
  </view>
</template>

<script setup>
import { ref } from 'vue';
import { goodsSearchApi } from '@/api/goods';

const keyword = ref('');
const goodsList = ref([]);
const searched = ref(false);
const detailItem = ref(null);

const onSearch = async () => {
  goodsList.value = await goodsSearchApi(keyword.value.trim());
  searched.value = true;
};

const viewAll = async () => {
  keyword.value = '';
  goodsList.value = await goodsSearchApi('');
  searched.value = true;
};

const openGoods = (item) => {
  detailItem.value = item;
};

const goWithGoods = (url, item) => {
  // Pass goods info via storage so the target page can pre-fill fields
  uni.setStorageSync('prefill_goods', item);
  detailItem.value = null;
  uni.navigateTo({ url });
};

const go = (url) => {
  uni.navigateTo({ url });
};

const formatTime = (t) => t ? String(t).replace('T', ' ').slice(0, 19) : '-';
</script>

<style scoped>
.brand-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 32rpx 0 24rpx;
}
.brand-name {
  font-size: 48rpx;
  font-weight: 700;
  color: #007AFF;
  letter-spacing: 4rpx;
}
.brand-sub {
  font-size: 24rpx;
  color: #8C8C9E;
  margin-top: 6rpx;
  letter-spacing: 2rpx;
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
.page {
  padding: 24rpx;
  padding-bottom: 120rpx; /* Prevent content from being covered */
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
}
.search-row {
  display: flex;
  align-items: center;
  gap: 12rpx;
}
.search-input {
  flex: 1;
  height: 74rpx;
  border: 1rpx solid #dcdfe6;
  border-radius: 12rpx;
  padding: 0 18rpx;
  background: #fff;
}
.search-btn {
  height: 68rpx;
  line-height: 68rpx;
  padding: 0 22rpx;
}
.action-panel {
  margin-top: 24rpx;
}
.large-btn {
  width: 100%;
  height: 88rpx;
  line-height: 88rpx;
  margin-bottom: 20rpx;
}
.row {
  display: flex;
  gap: 16rpx;
}
.half-btn {
  flex: 1;
  height: 82rpx;
  line-height: 82rpx;
}
.warn-btn {
  background: #ff9f43;
  color: #fff;
  border-radius: 14rpx;
}
.goods-item {
  padding: 18rpx 0;
  border-bottom: 1rpx solid #f0f2f5;
}
.goods-item:last-child {
  border-bottom: none;
}
.goods-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8rpx;
}
.name {
  font-weight: 600;
  flex: 1;
  margin-right: 16rpx;
}
.stock-badge {
  font-size: 22rpx;
  padding: 4rpx 14rpx;
  border-radius: 999rpx;
  white-space: nowrap;
  flex-shrink: 0;
}
.in-stock {
  background: #e8fff1;
  color: #28c76f;
}
.out-stock {
  background: #fff1f0;
  color: #ff4d4f;
}
.meta {
  color: #666;
  font-size: 24rpx;
  margin-top: 4rpx;
}
.empty-tip {
  text-align: center;
  color: #999;
  padding: 40rpx 0;
}
.grey-btn {
  background: #f0f2f5;
  color: #333;
  border-radius: 14rpx;
  border: none;
}
.placeholder {
  height: 260rpx;
}
.tap-hint {
  color: #bbb;
  font-size: 22rpx;
  margin-top: 10rpx;
}
.modal-mask {
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0,0,0,0.45);
  display: flex;
  align-items: flex-end;
  z-index: 999;
}
.modal-box {
  background: #fff;
  border-radius: 28rpx 28rpx 0 0;
  padding: 36rpx 32rpx 48rpx;
  width: 100%;
  box-sizing: border-box;
  max-height: 80vh;
  overflow-y: auto;
}
.modal-title {
  font-size: 34rpx;
  font-weight: 700;
  margin-bottom: 24rpx;
}
.modal-body {
  margin-bottom: 28rpx;
}
.drow {
  display: flex;
  padding: 12rpx 0;
  border-bottom: 1rpx solid #f5f5f5;
}
.dk {
  color: #999;
  font-size: 26rpx;
  width: 140rpx;
  flex-shrink: 0;
}
.dv {
  color: #333;
  font-size: 26rpx;
  flex: 1;
}
.modal-actions {
  display: flex;
  gap: 16rpx;
  margin-bottom: 20rpx;
}
.ma-btn {
  flex: 1;
  height: 80rpx;
  line-height: 80rpx;
}
.close-btn {
  width: 100%;
  height: 80rpx;
  line-height: 80rpx;
  background: #f0f2f5;
  color: #333;
  border-radius: 14rpx;
  border: none;
}
</style>
