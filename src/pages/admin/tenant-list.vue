<template>
  <view class="page">
    <view class="card add-card">
      <uni-forms ref="formRef" :modelValue="form" :rules="rules" label-position="top">
        <uni-forms-item label="租户名称" name="tenant_name" required>
          <uni-easyinput v-model="form.tenant_name" />
        </uni-forms-item>
        <uni-forms-item label="联系电话" name="contact_phone" required>
          <uni-easyinput v-model="form.contact_phone" />
        </uni-forms-item>
      </uni-forms>
      <button class="primary-btn" @click="createTenant">新增租户并生成管理员邀请码</button>
    </view>

    <view v-for="item in list" :key="item.tenant_id" class="card">
      <view class="name">{{ item.tenant_name }}</view>
      <view class="meta">联系电话：{{ item.contact_phone || '-' }}</view>
      <view class="meta">状态：{{ item.status === 1 ? '启用' : '停用' }}</view>
      <view class="meta">创建时间：{{ item.created_at }}</view>
    </view>
  </view>
</template>

<script setup>
import { reactive, ref } from 'vue';
import { onShow } from '@dcloudio/uni-app';
import { tenantCreateApi, tenantListApi } from '@/api/tenant';

const list = ref([]);
const formRef = ref();
const form = reactive({ tenant_name: '', contact_phone: '' });
const rules = {
  tenant_name: { rules: [{ required: true, errorMessage: '请输入租户名称' }] },
  contact_phone: { rules: [{ required: true, errorMessage: '请输入联系电话' }] }
};

const load = async () => {
  list.value = await tenantListApi();
};

onShow(load);

const createTenant = async () => {
  try {
    await formRef.value.validate();
    const data = await tenantCreateApi(form);
    uni.showModal({
      title: '创建成功',
      content: `管理员邀请码：${data.invite_code}\n可复制链接：${data.invite_link}`,
      showCancel: false
    });
    form.tenant_name = '';
    form.contact_phone = '';
    load();
  } catch (err) {
    // handled in request
  }
};
</script>

<style scoped>
.page {
  padding: 24rpx;
}
.name {
  font-weight: 700;
  margin-bottom: 10rpx;
}
.meta {
  color: #666;
  margin-top: 6rpx;
  font-size: 24rpx;
}
</style>
