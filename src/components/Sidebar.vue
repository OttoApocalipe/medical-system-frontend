<template>
  <div class="sidebar">
    <!-- 顶部：标题 + 新建 -->
    <div class="sidebar-header">
      <h3>我的会话</h3>
      <button @click="openModal">＋ 新建会话</button>
    </div>

    <!-- 中间：会话列表 -->
    <ul class="session-list">
      <li
        v-for="s in sessions"
        :key="s.session_id"
        :class="{ active: s.session_id === currentSessionId }"
        @click="selectSession(s)"
      >
        {{ s.title || "无标题" }}
      </li>
    </ul>

    <!-- 底部：退出登录按钮 -->
    <div class="sidebar-footer">
      <button class="logout-btn" @click="logout">退出登录</button>
    </div>

    <!-- 新建会话 Modal -->
    <div v-if="showModal" class="modal-overlay">
      <div class="modal">
        <h4>请输入新会话标题</h4>
        <input v-model="newSessionTitle" placeholder="新会话标题" />
        <div class="modal-actions">
          <button @click="confirmCreateSession">确定</button>
          <button @click="closeModal">取消</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref } from "vue";
// 封装好的请求发送工具
import request from "../utils/request";

export default {
  name: "Sidebar",
  props: {
    sessions: Array,
    currentSessionId: String,
  },
  emits: ["sessionSelected", "sessionCreated"],
  setup(props, { emit }) {
    const showModal = ref(false);
    const newSessionTitle = ref("");

    const openModal = () => {
      newSessionTitle.value = "";
      showModal.value = true;
    };

    const closeModal = () => {
      showModal.value = false;
    };

    const selectSession = (session) => {
      emit("sessionSelected", session.session_id);
      closeModal();
    };

    // 创建新会话
    const confirmCreateSession = async () => {
      const title = newSessionTitle.value.trim() || "新对话";
      try {
        const res = await request.post("/sessions/new", {
          title,
        });
        const newSession = res.data;
        emit("sessionCreated", newSession);
        closeModal();
      } catch (err) {
        console.error("创建新会话失败:", err);
        alert("创建新会话失败: " + (err.response?.data?.detail || "网络错误"));
      }
    };

    const logout = () => {
      localStorage.removeItem("access_token");
      localStorage.removeItem("user_id");
      localStorage.removeItem("session_id");
      window.location.href = "/login"; // 返回登录页
    };

    return {
      showModal,
      newSessionTitle,
      openModal,
      closeModal,
      selectSession,
      confirmCreateSession,
      logout,
    };
  },
};
</script>

<style scoped>
@import "../assets/css/side_bar.css";
</style>
