<template>
  <view class="page" v-if="detail">
    <view class="card">
      <view class="row"><text>商品名：</text><text>{{ detail.name }}</text></view>
      <view class="row"><text>英文名：</text><text>{{ detail.english_name || '-' }}</text></view>
      <view class="row"><text>厂家：</text><text>{{ detail.manufacturer || '-' }}</text></view>
      <view class="row"><text>货号：</text><text>{{ detail.item_number || '-' }}</text></view>
      <view class="row"><text>规格：</text><text>{{ detail.specification || '-' }}</text></view>
      <view class="row"><text>数量：</text><text>{{ detail.quantity || '-' }}</text></view>
      <view class="row"><text>位置：</text><text>{{ detail.location || '-' }}</text></view>
      <view class="row"><text>状态：</text><text>{{ statusText }}</text></view>
      <view class="row"><text>备注：</text><text>{{ detail.remark || '-' }}</text></view>
      <view class="row"><text>创建时间：</text><text>{{ detail.created_at }}</text></view>
    </view>

    <view class="card timeline">
      <view class="line">发起申请：{{ detail.created_at }}</view>
      <view class="line" v-if="detail.purchase_at">审批时间：{{ detail.purchase_at }}</view>
      <view class="line" v-if="detail.reject_reason">驳回原因：{{ detail.reject_reason }}</view>
      <view class="line" v-if="detail.confirm_at">确认收货：{{ detail.confirm_at }}</view>
    </view>

    <view v-if="canApprove && detail.status === 'pending'" class="card">
      <uni-forms ref="formRef" :modelValue="approveForm" :rules="rules" label-position="top">
        <uni-forms-item label="运单号（批准时必填）" name="tracking_number">
          <uni-easyinput v-model="approveForm.tracking_number" />
        </uni-forms-item>
        <uni-forms-item label="驳回原因（驳回时必填）" name="reject_reason">
          <uni-easyinput v-model="approveForm.reject_reason" type="textarea" />
        </uni-forms-item>
      </uni-forms>
      <view class="btn-row">
        <button class="primary-btn" @click="approve('approved')">批准</button>
        <button class="reject" @click="approve('rejected')">驳回</button>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed, ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import { useUserStore } from '@/store/user';
import { ROLES, STATUS_TEXT } from '@/utils/constants';
import { purchaseApproveApi, purchaseMyListApi } from '@/api/purchase';

const store = useUserStore();
const detail = ref(null);
const id = ref('');
const formRef = ref();
const approveForm = ref({ tracking_number: '', reject_reason: '' });

const rules = {
  tracking_number: { rules: [] },
  reject_reason: { rules: [] }
};

const canApprove = computed(() => store.currentRole === ROLES.TENANT_ADMIN);
const statusText = computed(() => STATUS_TEXT[detail.value?.status] || detail.value?.status);

onLoad(async (query) => {
  id.value = query.id;
  const rows = await purchaseMyListApi({ pageNo: 1, pageSize: 1000 });
  detail.value = rows.find((x) => String(x.request_id) === String(id.value));
});

const approve = async (status) => {
  if (status === 'approved' && !approveForm.value.tracking_number) {
    uni.showToast({ title: '请填写运单号', icon: 'none' });
    return;
  }
  if (status === 'rejected' && !approveForm.value.reject_reason) {
    uni.showToast({ title: '请填写驳回原因', icon: 'none' });
    return;
  }
  await purchaseApproveApi({ request_id: id.value, status, ...approveForm.value });
  uni.showToast({ title: '操作成功', icon: 'success' });
  uni.navigateBack();
};
</script>

<style scoped>
.page {
  padding: 24rpx;
}
.row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 14rpx;
}
.timeline .line {
  margin-bottom: 10rpx;
  color: #666;
}
.btn-row {
  display: flex;
  gap: 16rpx;
}
.btn-row button {
  flex: 1;
}
.reject {
  background: #fff1f0;
  color: #ff4d4f;
}
</style>
