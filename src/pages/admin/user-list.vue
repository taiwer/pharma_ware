<template>
  <view class="page">
    <view style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20rpx;">
      <view v-if="targetTenantName" class="tenant-title" style="margin-bottom: 0;">当前管理：{{ targetTenantName }}</view>
      <view v-else class="tenant-title" style="margin-bottom: 0;">用户管理</view>
      <button class="small-btn primary-btn" style="margin: 0; padding: 0 20rpx;" @click="onInviteMembers">邀请新成员</button>
    </view>
    <view class="summary-card" v-if="list.length">
      <view class="summary-item">
        <text class="label">当前用户总数</text>
        <text class="value">{{ list.length }} 人</text>
      </view>
    </view>
    
    <view v-if="!list.length" class="empty-tip">暂无用户</view>

    <view v-for="item in list" :key="item.user_id" class="card">
      <view class="name">{{ item.real_name || '-' }}（{{ item.role }}）</view>
      <view class="meta">手机号：{{ item.phone || '-' }}</view>
      <view class="meta">绑定时间：{{ item.bind_at || '-' }}</view>
      <view class="meta">状态：{{ item.status === 1 ? '启用' : '停用' }}</view>
      <view class="actions">
        <button class="small-btn primary-btn" @click="openEditDialog(item)">编辑</button>
        <button class="small-btn danger-btn" @click="confirmDelete(item)">删除</button>
      </view>
    </view>

    <!-- 编辑弹窗 -->
    <uni-popup ref="editPopup" type="dialog">
      <uni-popup-dialog
        mode="input"
        title="编辑用户信息"
        :value="currentItem?.real_name"
        placeholder="请输入真实姓名"
        @confirm="onEditConfirm"
      >
        <view style="padding: 20rpx 0;">
          <view style="margin-bottom: 20rpx;font-size:30rpx;">真实姓名</view>
          <uni-easyinput v-model="editForm.real_name" placeholder="请输入真实姓名" />
          
          <view style="margin: 30rpx 0 20rpx;font-size:30rpx;">账号状态</view>
          <switch :checked="editForm.status === 1" @change="e => editForm.status = e.detail.value ? 1 : 0" />
          <text style="margin-left: 20rpx;font-size:28rpx;color:#666;">
            {{ editForm.status === 1 ? '启用' : '停用' }}
          </text>
        </view>
      </uni-popup-dialog>
    </uni-popup>

    <!-- 微信转发弹窗 -->
    <uni-popup ref="invitePopup" type="center">
      <view class="invite-modal">
        <view class="modal-title">邀请新成员</view>
        <view class="modal-content">
          邀请码已生成：<text style="color: #007aff; font-weight: bold;">{{ generatedInviteCode }}</text>
        </view>
        <view class="modal-actions">
          <button class="modal-btn cancel" @click="invitePopup.close()">取消</button>
          <button class="modal-btn confirm" open-type="share">发给微信好友</button>
        </view>
      </view>
    </uni-popup>
  </view>
</template>

<script setup>
import { ref, reactive } from 'vue';
import { onLoad, onShow, onShareAppMessage } from '@dcloudio/uni-app';
import { userListApi, userUpdateApi, userDeleteApi } from '@/api/user';
import { inviteGenerateApi } from '@/api/invite';

const list = ref([]);
const editPopup = ref(null);
const currentItem = ref(null);
const editForm = reactive({ real_name: '', status: 1 });
const targetTenantId = ref('');
const targetTenantName = ref('');
const invitePopup = ref(null);
const generatedInviteCode = ref('');

const onInviteMembers = async () => {
  try {
    const res = await inviteGenerateApi({
      role: 'regular_user',
      tenant_id: targetTenantId.value ? parseInt(targetTenantId.value, 10) : undefined
    });
    generatedInviteCode.value = res.invite_code;
    invitePopup.value.open();
  } catch (error) {
    uni.showToast({ title: '获取邀请码失败', icon: 'none' });
  }
};

onShareAppMessage((res) => {
  if (res.from === 'button') {
    invitePopup.value.close();
    return {
      title: `邀请您加入 ${targetTenantName.value || '仓库系统'}`,
      path: `/pages/login/invite?code=${generatedInviteCode.value}&role=regular_user&tenant_name=${encodeURIComponent(targetTenantName.value || '')}`
    };
  }
  return {
    title: '用户管理',
    path: '/pages/admin/user-list'
  };
});

onLoad((options) => {
  if (options.tenant_id) {
    targetTenantId.value = options.tenant_id;
  }
  if (options.tenant_name) {
    targetTenantName.value = decodeURIComponent(options.tenant_name);
    uni.setNavigationBarTitle({ title: `${targetTenantName.value} - 用户管理` });
  }
});

const load = async () => {
  list.value = await userListApi(targetTenantId.value ? { tenant_id: targetTenantId.value } : {});
};

onShow(load);

const openEditDialog = (item) => {
  currentItem.value = item;
  editForm.real_name = item.real_name || '';
  editForm.status = item.status;
  editPopup.value.open();
};

const onEditConfirm = async () => {
  if (!editForm.real_name) {
    uni.showToast({ title: '姓名不能为空', icon: 'none' });
    return;
  }
  await userUpdateApi({
    user_id: currentItem.value.user_id,
    real_name: editForm.real_name,
    status: editForm.status
  });
  uni.showToast({ title: '修改成功', icon: 'success' });
  editPopup.value.close();
  load();
};

const confirmDelete = (item) => {
  uni.showModal({
    title: '确认删除',
    content: `确定要删除用户「${item.real_name || item.phone}」吗？`,
    success: async (res) => {
      if (res.confirm) {
        await userDeleteApi({ user_id: item.user_id });
        uni.showToast({ title: '删除成功', icon: 'success' });
        load();
      }
    }
  });
};
</script>

<style scoped>
.page {
  padding: 24rpx;
}
.tenant-title {
  font-size: 32rpx;
  font-weight: bold;
  margin-bottom: 20rpx;
  color: #333;
}
.summary-card {
  display: flex;
  justify-content: space-around;
  margin-bottom: 24rpx;
  background: #f0f8ff;
  border: 1rpx solid #cce5ff;
  border-radius: 12rpx;
  padding: 20rpx;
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
.empty-tip {
  text-align: center;
  color: #999;
  font-size: 28rpx;
  margin-top: 50rpx;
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
.actions {
  display: flex;
  justify-content: flex-end;
  margin-top: 20rpx;
}
.small-btn {
  margin: 0 0 0 20rpx;
  padding: 0 30rpx;
  height: 60rpx;
  line-height: 60rpx;
  font-size: 26rpx;
  border-radius: 30rpx;
}
.danger-btn {
  background-color: #ff4d4f;
  color: #fff;
}
.invite-modal {
  width: 600rpx;
  background-color: #fff;
  border-radius: 16rpx;
  padding: 40rpx;
  box-sizing: border-box;
}
.modal-title {
  font-size: 34rpx;
  font-weight: bold;
  text-align: center;
  margin-bottom: 30rpx;
}
.modal-content {
  font-size: 28rpx;
  color: #666;
  text-align: center;
  margin-bottom: 40rpx;
}
.modal-actions {
  display: flex;
  justify-content: space-between;
}
.modal-btn {
  flex: 1;
  font-size: 28rpx;
  border-radius: 40rpx;
  padding: 0;
  height: 70rpx;
  line-height: 70rpx;
}
.modal-btn.cancel {
  background-color: #f5f5f5;
  color: #333;
  margin-right: 20rpx;
}
.modal-btn.confirm {
  background-color: #007aff;
  color: #fff;
  margin-left: 20rpx;
}
</style>
