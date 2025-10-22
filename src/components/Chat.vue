<template>
  <div class="chat-container">
    <div class="chat-header">
      <h2>Medical System</h2>
    </div>

    <div class="chat-messages" ref="chatScroll">
      <div
        v-for="msg in currentMessages"
        :key="msg.id"
        :class="['chat-message', msg.type]"
      >
        <!-- AI 消息用 Markdown 渲染 -->
        <div
          v-if="msg.type === 'ai'"
          class="message-content"
          v-html="renderMarkdown(msg.content)"
        ></div>

        <!-- 用户消息用纯文本 -->
        <div v-else class="message-content">
          {{ msg.content }}
        </div>
      </div>

      <!-- AI 正在思考提示 -->
      <div v-if="loading" class="chat-message ai">
        <div class="message-content thinking">
          <span></span><span></span><span></span>
        </div>
      </div>
    </div>

    <div class="chat-input">
      <textarea
        v-model="userInput"
        @keyup.enter.exact.prevent="sendMessage"
        placeholder="请输入你的问题..."
        rows="1"
      ></textarea>
      <button @click="sendMessage">发送</button>
    </div>
  </div>
</template>

<script>
import { ref, watch, nextTick, computed } from "vue";
import axios from "axios";
import { v4 as uuidv4 } from "uuid";
import { marked } from "marked";
import DOMPurify from "dompurify";

export default {
  name: "Chat",
  props: {
    sessionId: String,
    chatHistories: Object,
  },
  emits: ["updateHistory"],
  setup(props, { emit }) {
    const userInput = ref("");
    const chatScroll = ref(null);
    const loading = ref(false); // AI 正在思考状态

    const scrollToBottom = () => {
      nextTick(() => {
        if (chatScroll.value) {
          chatScroll.value.scrollTop = chatScroll.value.scrollHeight;
        }
      });
    };

    const currentMessages = computed(() => {
      return props.sessionId ? props.chatHistories[props.sessionId] || [] : [];
    });

    watch(currentMessages, () => {
      scrollToBottom();
    });

    const loadHistory = async () => {
      if (!props.sessionId || currentMessages.value.length) return;
      try {
        const res = await axios.post("/api/history", {
          session_id: props.sessionId,
        });
        const messages = (res.data.data || []).map((msg) => ({
          id: msg.id || uuidv4(),
          type: msg.type === "AIMessage" ? "ai" : "human",
          content: msg.content,
        }));
        emit("updateHistory", props.sessionId, messages);
      } catch (err) {
        console.error("加载历史消息失败:", err);
      }
    };

    const sendMessage = async () => {
      const question = userInput.value.trim();
      if (!question || !props.sessionId) return;

      const newMessages = [
        ...(props.chatHistories[props.sessionId] || []),
        { id: uuidv4(), type: "human", content: question },
      ];
      emit("updateHistory", props.sessionId, newMessages);
      userInput.value = "";

      loading.value = true; // 显示思考动画

      try {
        const res = await axios.post("/api/inference", {
          queries: [{ question, session_id: props.sessionId }],
        });
        const aiReply = res.data.data?.[0];
        const updated = [
          ...newMessages,
          {
            id: uuidv4(),
            type: "ai",
            content: aiReply ? aiReply.output : "AI 回复失败，请稍后再试。",
          },
        ];
        emit("updateHistory", props.sessionId, updated);
      } catch (err) {
        const updated = [
          ...newMessages,
          { id: uuidv4(), type: "ai", content: "AI 回复失败，请稍后再试。" },
        ];
        emit("updateHistory", props.sessionId, updated);
      } finally {
        loading.value = false; // 隐藏思考动画
      }
    };

    const renderMarkdown = (text) => {
      if (!text) return "";
      const rawHtml = marked.parse(text);
      return DOMPurify.sanitize(rawHtml);
    };

    watch(() => props.sessionId, () => loadHistory());

    return {
      userInput,
      chatScroll,
      sendMessage,
      currentMessages,
      renderMarkdown,
      loading,
    };
  },
};
</script>

<style scoped>
@import "../assets/css/chat.css";

/* 三个点闪烁动画 */
.thinking {
  display: flex;
  gap: 4px;
}

.thinking span {
  width: 6px;
  height: 6px;
  background-color: #e5e5ea;
  border-radius: 50%;
  display: inline-block;
  animation: blink 1s infinite;
}

.thinking span:nth-child(2) {
  animation-delay: 0.2s;
}
.thinking span:nth-child(3) {
  animation-delay: 0.4s;
}

@keyframes blink {
  0%, 80%, 100% {
    opacity: 0;
  }
  40% {
    opacity: 1;
  }
}
</style>
