<template>
  <view class="page">
    <view class="card form-wrap">
      <view class="field">
        <view class="label">申请人</view>
        <input class="input input-disabled" :value="applicantName" disabled />
      </view>
      <view class="field">
        <view class="label">商品名 <text class="required">*</text></view>
        <input class="input" v-model="form.name" placeholder="请输入商品名" />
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
        <view class="label">数量</view>
        <input class="input" v-model="form.quantity" type="number" />
      </view>
      <view class="field">
        <view class="label">位置</view>
        <input class="input" v-model="form.location" placeholder="例如：冰箱/货架" />
      </view>
      <view class="field">
        <view class="label">销售联系方式</view>
        <input class="input" v-model="form.sales_contact" />
      </view>
      <view class="field">
        <view class="label">备注</view>
        <textarea class="textarea" v-model="form.remark" />
      </view>
    </view>

    <view class="footer">
      <button class="primary-btn" @click="submit">提交申请</button>
    </view>
  </view>
</template>

<script setup>
import { computed, reactive } from 'vue';
import { useUserStore } from '@/store/user';
import { purchaseSubmitApi } from '@/api/purchase';

const store = useUserStore();
const applicantName = computed(() => store.userInfo?.real_name || '-');

const form = reactive({
  name: '',
  english_name: '',
  manufacturer: '',
  item_number: '',
  specification: '',
  quantity: '',
  location: '',
  sales_contact: '',
  remark: ''
});

const submit = async () => {
  if (!form.name) {
    uni.showToast({ title: '请输入商品名', icon: 'none' });
    return;
  }
  try {
    await purchaseSubmitApi(form);
    uni.showToast({ title: '提交成功', icon: 'success' });
    uni.navigateTo({ url: '/pages/purchase/list' });
  } catch (err) {
    // handled in request
  }
};
</script>

<style scoped>
.page {
  padding: 24rpx;
  padding-bottom: 140rpx;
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
.footer {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  background: #fff;
  padding: 16rpx 24rpx calc(16rpx + env(safe-area-inset-bottom));
  box-shadow: 0 -6rpx 18rpx rgba(0, 0, 0, 0.05);
}
</style>
