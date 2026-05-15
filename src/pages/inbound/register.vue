<template>
  <view class="page">
    <view class="card">
      <view class="search-bar">
        <input class="search-input" v-model="keyword" placeholder="输入商品名搜索已有商品" @confirm="searchGoods" />
        <button class="search-btn" size="mini" @click="searchGoods">搜索</button>
      </view>
      <view v-if="suggestions.length" class="suggestions">
        <view v-for="g in suggestions" :key="g.goods_id" class="suggest-item" @click="pickGoods(g)">
          {{ g.name }} / {{ g.item_number || '-' }}
        </view>
      </view>

      <view class="field">
        <view class="label">商品名 <text class="required">*</text></view>
        <input class="input" v-model="form.name" />
      </view>
      <view class="field">
        <view class="label">英文名/缩写名</view>
        <input class="input" v-model="form.english_name" />
      </view>
      <view class="field">
        <view class="label">厂家</view>
        <input class="input" v-model="form.manufacturer" />
      </view>
      <view class="field">
        <view class="label">货号</view>
        <input class="input" v-model="form.item_number" />
      </view>
      <view class="field">
        <view class="label">规格</view>
        <input class="input" v-model="form.specification" />
      </view>
      <view class="field">
        <view class="label">数量 <text class="required">*</text></view>
        <input class="input" type="number" v-model="form.quantity_in" />
      </view>
      <view class="field">
        <view class="label">位置 <text class="required">*</text></view>
        <input class="input" v-model="form.location" placeholder="例如：货架A1" />
      </view>
      <view class="field">
        <view class="label">备注</view>
        <textarea class="textarea" v-model="form.remark" />
      </view>

      <button class="primary-btn" @click="submit">提交入库</button>
    </view>
  </view>
</template>

<script setup>
import { reactive, ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import { goodsSearchApi } from '@/api/goods';
import { inboundManualApi } from '@/api/inbound';

const keyword = ref('');
const suggestions = ref([]);
const form = reactive({
  name: '',
  english_name: '',
  manufacturer: '',
  item_number: '',
  specification: '',
  quantity_in: '',
  location: '',
  remark: ''
});

onLoad(() => {
  const prefill = uni.getStorageSync('prefill_goods');
  if (prefill) {
    form.name = prefill.name || '';
    form.english_name = prefill.english_name || '';
    form.manufacturer = prefill.manufacturer || '';
    form.item_number = prefill.item_number || '';
    form.specification = prefill.specification || '';
    uni.removeStorageSync('prefill_goods');
  }
});

const searchGoods = async () => {
  suggestions.value = await goodsSearchApi(keyword.value);
};

const pickGoods = (g) => {
  form.name = g.name || '';
  form.english_name = g.english_name || '';
  form.manufacturer = g.manufacturer || '';
  form.item_number = g.item_number || '';
  form.specification = g.specification || '';
  suggestions.value = [];
};

const submit = async () => {
  if (!form.name) { uni.showToast({ title: '请输入商品名', icon: 'none' }); return; }
  if (!form.quantity_in) { uni.showToast({ title: '请输入数量', icon: 'none' }); return; }
  if (!form.location) { uni.showToast({ title: '请输入位置', icon: 'none' }); return; }
  try {
    await inboundManualApi(form);
    uni.showToast({ title: '入库成功，库存已更新', icon: 'success' });
    setTimeout(() => uni.navigateBack(), 800);
  } catch (err) {
    // handled in request
  }
};
</script>

<style scoped>
.page {
  padding: 24rpx;
}
.search-bar {
  display: flex;
  gap: 16rpx;
  margin-bottom: 20rpx;
  align-items: center;
}
.search-input {
  flex: 1;
  height: 72rpx;
  border: 1rpx solid #dcdfe6;
  border-radius: 12rpx;
  padding: 0 20rpx;
  background: #fff;
}
.search-btn {
  flex-shrink: 0;
  background: #007aff;
  color: #fff;
  border-radius: 12rpx;
  font-size: 26rpx;
  line-height: 72rpx;
  padding: 0 24rpx;
}
.field {
  margin-bottom: 20rpx;
}
.label {
  margin-bottom: 10rpx;
  color: #333;
  font-size: 28rpx;
}
.required {
  color: #ff4d4f;
}
.input {
  height: 76rpx;
  border: 1rpx solid #dcdfe6;
  border-radius: 12rpx;
  padding: 0 20rpx;
  background: #fff;
  width: 100%;
  box-sizing: border-box;
}
.textarea {
  border: 1rpx solid #dcdfe6;
  border-radius: 12rpx;
  padding: 16rpx 20rpx;
  background: #fff;
  width: 100%;
  box-sizing: border-box;
  min-height: 150rpx;
}
.suggestions {
  margin: 8rpx 0 20rpx;
  border: 1rpx solid #ebedf0;
  border-radius: 12rpx;
}
.suggest-item {
  padding: 16rpx;
  border-bottom: 1rpx solid #f2f3f5;
}
.suggest-item:last-child {
  border-bottom: none;
}
</style>
