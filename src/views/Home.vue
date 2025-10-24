<template>
  <div class="home-container">
    <Sidebar
      :sessions="sessions"
      :current-session-id="currentSessionId"
      @sessionSelected="onSessionChange"
      @sessionCreated="onSessionCreated"
    />
    <Chat
      :session-id="currentSessionId"
      :chat-histories="chatHistories"
      @updateHistory="updateHistory"
    />
  </div>
</template>

<script>
import { ref, reactive, onMounted } from "vue";
import Sidebar from "../components/Sidebar.vue";
import Chat from "../components/Chat.vue";
// 封装好的请求发送工具
import request from "../utils/request";

export default {
  components: { Sidebar, Chat },
  setup() {
    const sessions = ref([]);
    const currentSessionId = ref(localStorage.getItem("session_id") || "");
    const chatHistories = reactive({}); // key: sessionId, value: messages array
    const userId = Number(localStorage.getItem("user_id"));

    // 拉取所有 session
    const loadSessions = async () => {
      try {
        const res = await request.post("/sessions/list",{});
        console.log(res)
        sessions.value = res.data || [];

        // 确保 currentSessionId 在 sessions 中
        if (!sessions.value.find((s) => s.session_id === currentSessionId.value)) {
          currentSessionId.value = "";
        } else {
          loadHistory(currentSessionId.value);
        }
      } catch (err) {
        console.error("加载会话失败:", err);
        alert("加载会话失败: " + (err.response?.data?.message || "网络错误"));
      }
    };

    // 加载某个 session 的历史消息
    const loadHistory = async (sessionId) => {
      if (!sessionId || chatHistories[sessionId]) return; //
      try {
        const res = await request.post("/history", {
          session_id: sessionId
        });
        chatHistories[sessionId] = (res.data || []).map((msg) => ({
          id: msg.id || crypto.randomUUID(),
          type: msg.type === "AIMessage" ? "ai" : "human",
          content: msg.content,
        }));
      } catch (err) {
        console.error("加载历史消息失败:", err);
        alert("加载历史消息失败: " + (err.response?.data?.detail || "网络错误"));
        chatHistories[sessionId] = [];
      }
    };

    // 切换 session
    const onSessionChange = (sessionId) => {
      currentSessionId.value = sessionId;
      localStorage.setItem("session_id", sessionId);
      loadHistory(sessionId);
    };

    // 新建 session 后加入列表并选中
    const onSessionCreated = (newSession) => {
      sessions.value.unshift(newSession);
      onSessionChange(newSession.session_id);
    };

    // 当 Chat 发送新消息时更新 chatHistories
    const updateHistory = (sessionId, messages) => {
      chatHistories[sessionId] = messages;
    };

    onMounted(() => {
      loadSessions();
    });

    return {
      sessions,
      currentSessionId,
      chatHistories,
      onSessionChange,
      onSessionCreated,
      updateHistory,
    };
  },
};
</script>

<style scoped>
@import "../assets/css/home.css";
</style>
