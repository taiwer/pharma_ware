<template>
  <view class="page">
    <view class="card add-card">
      <uni-forms ref="formRef" :modelValue="form" :rules="rules" label-position="top">
        <uni-forms-item label="租户名称" name="tenant_name" required>
          <uni-easyinput v-model="form.tenant_name" />
        </uni-forms-item>
        <uni-forms-item label="联系电话" name="contact_phone">
          <uni-easyinput v-model="form.contact_phone" />
        </uni-forms-item>
      </uni-forms>
      <button class="primary-btn" @click="createTenant">新增租户并生成管理员邀请码</button>
    </view>

    <view class="card summary-card">
      <view class="summary-item">
        <text class="label">入驻租户：</text>
        <text class="value">{{ summary.tenantCount }} 个</text>
      </view>
      <view class="summary-item">
        <text class="label">平台用户：</text>
        <text class="value">{{ summary.userCount }} 人</text>
      </view>
    </view>

    <view v-for="item in list" :key="item.tenant_id" class="card">
      <view class="name" @click="copyText(item.tenant_name, '租户名称')">
        {{ item.tenant_name }}
        <text class="copy-text">复制</text>
      </view>
      <view class="meta" @click="copyText(item.contact_phone, '联系电话')">
        联系电话：{{ item.contact_phone || '-' }}
        <text v-if="item.contact_phone" class="copy-text">复制</text>
      </view>
      <view class="meta" @click="copyText(item.admin_invite_code, '管理员邀请码')">
        管理员邀请码：{{ item.admin_invite_code || '(未生成)' }}
        <text v-if="item.admin_invite_used_by" style="color: #dd524d; margin-left: 10rpx;">(已被使用)</text>
        <text v-if="item.admin_invite_code" class="copy-text">复制</text>
      </view>
      <view class="meta" @click="copyText(item.invite_code, '内部邀请码')">
        租户内部邀请码：{{ item.invite_code || '-' }}
        <text v-if="item.invite_code" class="copy-text">复制</text>
      </view>
      <view class="meta">当前人数：{{ item.user_count }} 人</view>
      <view class="meta">最近使用：{{ item.last_active_time || '暂无使用记录' }}</view>
      <view class="meta">状态：{{ item.status === 1 ? '启用' : '停用' }}</view>
      <view class="meta">创建时间：{{ item.created_at }}</view>
      
      <view class="actions">
        <button class="small-btn primary-btn" style="background:#e6f7ff; border-color:#91d5ff;" @click="manageUsers(item)">管理人员</button>
        <button class="small-btn primary-btn" @click="openEditDialog(item)">编辑</button>
        <button class="small-btn danger-btn" @click="deleteTenant(item)">删除</button>
      </view>
    </view>

    <!-- 编辑弹窗 -->
    <uni-popup ref="editPopup" type="dialog">
      <uni-popup-dialog
        mode="base"
        title="编辑租户信息"
        @confirm="onEditConfirm"
      >
        <view style="padding: 20rpx 0;">
          <view style="margin-bottom: 20rpx;font-size:30rpx;">租户名称</view>
          <uni-easyinput v-model="editForm.tenant_name" placeholder="请输入租户名称" />
          <view style="margin: 30rpx 0 20rpx;font-size:30rpx;">联系电话</view>
          <uni-easyinput v-model="editForm.contact_phone" placeholder="选填，联系电话" />
          <view style="margin: 30rpx 0 20rpx;font-size:30rpx;">可用状态</view>
          <radio-group @change="e => editForm.status = parseInt(e.detail.value)">
            <label style="margin-right: 40rpx; font-size:28rpx; color:#333;">
              <radio value="1" :checked="editForm.status === 1" style="transform:scale(0.8)" /> 启用
            </label>
            <label style="font-size:28rpx; color:#333;">
              <radio value="0" :checked="editForm.status === 0" style="transform:scale(0.8)" /> 停用
            </label>
          </radio-group>
        </view>
      </uni-popup-dialog>
    </uni-popup>
    
  </view>
</template>

<script setup>
import { reactive, ref, computed } from 'vue';
import { onShow } from '@dcloudio/uni-app';
import { tenantCreateApi, tenantListApi, tenantUpdateApi, tenantDeleteApi } from '@/api/tenant';

const list = ref([]);
const formRef = ref();
const form = reactive({ tenant_name: '', contact_phone: '' });
const rules = {
  tenant_name: { rules: [{ required: true, errorMessage: '请输入租户名称' }] }
};

const summary = computed(() => {
  return {
    tenantCount: list.value.length,
    userCount: list.value.reduce((sum, item) => sum + (item.user_count || 0), 0)
  };
});

const load = async () => {
  list.value = await tenantListApi();
};

onShow(load);

const editPopup = ref();
const currentItem = ref(null);
const editForm = reactive({ tenant_id: '', tenant_name: '', contact_phone: '', status: 1 });

const manageUsers = (item) => {
  uni.navigateTo({
    url: `/pages/admin/user-list?tenant_id=${item.tenant_id}&tenant_name=${encodeURIComponent(item.tenant_name)}`
  });
};

const openEditDialog = (item) => {
  currentItem.value = item;
  editForm.tenant_id = item.tenant_id;
  editForm.tenant_name = item.tenant_name;
  editForm.contact_phone = item.contact_phone || '';
  editForm.status = item.status;
  editPopup.value.open();
};

const onEditConfirm = async () => {
  if (!editForm.tenant_name.trim()) {
    return uni.showToast({ title: '租户名称不能为空', icon: 'none' });
  }
  try {
    await tenantUpdateApi(editForm);
    uni.showToast({ title: '修改成功', icon: 'success' });
    load();
  } catch (err) {
    //
  }
};

const deleteTenant = (item) => {
  uni.showModal({
    title: '确认删除该租户吗？',
    content: '',
    editable: true,
    placeholderText: '请输入超管码以确认删除',
    success: async (res) => {
      if (res.confirm) {
        const code = res.content;
        if (!code) return uni.showToast({ title: '已取消：未输入超管码', icon: 'none' });
        try {
          await tenantDeleteApi({ tenant_id: item.tenant_id, super_admin_code: code });
          uni.showToast({ title: '删除成功', icon: 'success' });
          load();
        } catch (err) {
          //
        }
      }
    }
  });
};

const copyText = (text, label) => {
  if (!text) return;
  uni.setClipboardData({
    data: text,
    success: () => {
      uni.showToast({ title: `${label}已复制`, icon: 'success' });
    }
  });
};

const createTenant = async () => {
  try {
    await formRef.value.validate();
    const data = await tenantCreateApi(form);
    uni.showModal({
      title: '创建成功',
      content: `租户管理员邀请码：\n${data.invite_code}`,
      showCancel: false,
      confirmText: '一键复制',
      success: (res) => {
        if (res.confirm) {
          copyText(data.invite_code, '管理员邀请码');
        }
      }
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
.summary-card {
  display: flex;
  justify-content: space-around;
  margin-bottom: 24rpx;
  background: #f0f8ff;
  border: 1rpx solid #cce5ff;
}
.summary-item {
  display: flex;
  flex-direction: column;
  align-items: center;
}
.summary-item .label {
  font-size: 26rpx;
  color: #666;
  margin-bottom: 8rpx;
}
.summary-item .value {
  font-size: 36rpx;
  font-weight: bold;
  color: #007aff;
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
.copy-text {
  color: #007aff;
  font-size: 24rpx;
  margin-left: 10rpx;
  font-weight: normal;
}
.actions {
  display: flex;
  margin-top: 16rpx;
  border-top: 1rpx solid #eee;
  padding-top: 16rpx;
  justify-content: flex-end;
}
.small-btn {
  margin: 0 0 0 16rpx;
  font-size: 24rpx;
  padding: 0 24rpx;
  height: 56rpx;
  line-height: 56rpx;
}
.danger-btn {
  background: #f5f5f5;
  color: #dd524d;
}
.danger-btn::after {
  border: 1rpx solid #dd524d;
}
.primary-btn.small-btn {
  background: #f5f5f5;
  color: #007aff;
}
.primary-btn.small-btn::after {
  border: 1rpx solid #007aff;
}
</style>
