<template>
  <view class="page">
    <view class="card">
      <view class="search-bar">
        <input class="search-input" v-model="keyword" placeholder="搜索商品" @confirm="searchGoods" />
        <button class="search-btn" size="mini" @click="searchGoods">搜索</button>
      </view>
      <view v-if="suggestions.length" class="suggestions">
        <view v-for="g in suggestions" :key="g.goods_id" class="suggest-item" @click="pickGoods(g)">
          {{ g.name }} / {{ g.item_number || '-' }}
        </view>
      </view>

      <view class="stock">当前位置库存：{{ currentStock }}</view>

      <view class="field">
        <view class="label">商品名</view>
        <input class="input input-disabled" :value="form.name" disabled />
      </view>
      <view class="field">
        <view class="label">领取人 <text class="required">*</text></view>
        <input class="input" v-model="form.recipient" />
      </view>
      <view class="field">
        <view class="label">领取人手机号</view>
        <input class="input" v-model="form.recipient_phone" type="number" />
      </view>
      <view class="field">
        <view class="label">领取数量 <text class="required">*</text></view>
        <input class="input" type="number" v-model="form.quantity_out" />
      </view>
      <view class="field">
        <view class="label">位置 <text class="required">*</text></view>
        <input class="input" v-model="form.location" />
      </view>
      <view class="field">
        <view class="label">备注</view>
        <textarea class="textarea" v-model="form.remark" />
      </view>

      <button class="primary-btn" @click="submit">提交出库</button>
    </view>
  </view>
</template>

<script setup>
import { computed, reactive, ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import { goodsSearchApi } from '@/api/goods';
import { outboundManualApi } from '@/api/outbound';
import { stockListApi } from '@/api/stock';

const keyword = ref('');
const suggestions = ref([]);
const stockRows = ref([]);
const form = reactive({
  goods_id: '',
  name: '',
  recipient: '',
  recipient_phone: '',
  quantity_out: '',
  location: '',
  remark: ''
});

onLoad(async () => {
  const prefill = uni.getStorageSync('prefill_goods');
  if (prefill) {
    form.goods_id = prefill.goods_id || '';
    form.name = prefill.name || '';
    form.location = prefill.locations ? prefill.locations.split(',')[0].trim() : '';
    uni.removeStorageSync('prefill_goods');
    if (form.goods_id) {
      stockRows.value = await stockListApi({ goods_id: form.goods_id });
    }
  }
});

const currentStock = computed(() => {
  if (!form.location) return '-';
  const row = stockRows.value.find((x) => x.location === form.location);
  return row ? row.current_quantity : 0;
});

const searchGoods = async () => {
  suggestions.value = await goodsSearchApi(keyword.value);
};

const pickGoods = async (g) => {
  form.goods_id = g.goods_id;
  form.name = g.name;
  form.location = g.location || '';
  suggestions.value = [];
  stockRows.value = await stockListApi({ goods_id: g.goods_id });
};

const submit = async () => {
  if (!form.recipient) { uni.showToast({ title: '请输入领取人', icon: 'none' }); return; }
  if (!form.quantity_out) { uni.showToast({ title: '请输入领取数量', icon: 'none' }); return; }
  if (!form.location) { uni.showToast({ title: '请输入位置', icon: 'none' }); return; }
  try {
    if (Number(form.quantity_out) > Number(currentStock.value || 0)) {
      uni.showToast({ title: '库存不足', icon: 'none' });
      return;
    }
    await outboundManualApi(form);
    uni.showToast({ title: '出库成功', icon: 'success' });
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
.stock {
  margin: 16rpx 0;
  color: #007aff;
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
.input-disabled {
  background: #f5f7fa;
  color: #999;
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
