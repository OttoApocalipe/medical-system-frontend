<template>
  <div class="login-container">
    <h2>登录 Medical System</h2>

    <div class="form-group email-group">
      <label>邮箱：</label>
      <input type="email" v-model="email" placeholder="请输入邮箱" class="email-input"/>
      <button @click="sendCode" :disabled="sendingCode">
        {{ sendingCode ? countdownText : "发送验证码" }}
      </button>
    </div>

    <div class="form-group">
      <label>验证码：</label>
      <input type="text" v-model="code" placeholder="请输入验证码" class="code-input"/>
    </div>

    <button class="login-btn" @click="login">登录</button>
  </div>
</template>

<script>
import { ref, onUnmounted } from "vue";
import { useRouter } from "vue-router";
// 封装好的请求发送工具
import request from "../utils/request"

export default {
  name: "Login",
  setup() {
    const email = ref("");
    const code = ref("");
    const sendingCode = ref(false);
    const countdown = ref(60);
    const countdownText = ref("发送验证码");
    const router = useRouter();

    let timer = null;

    const sendCode = async () => {
      if (!email.value) {
        alert("请输入邮箱");
        return;
      }

      try {
        sendingCode.value = true;
        const res = await request.post("/login/send-code", { email: email.value });
        alert(res.message);

        // 开启倒计时
        countdown.value = 60;
        countdownText.value = `${countdown.value}s`;
        timer = setInterval(() => {
          countdown.value -= 1;
          countdownText.value = `${countdown.value}s`;
          if (countdown.value <= 0) {
            clearInterval(timer);
            sendingCode.value = false;
            countdownText.value = "发送验证码";
          }
        }, 1000);
      } catch (err) {
        console.log(err);
        sendingCode.value = false;
        alert(err.response?.data?.message || "发送验证码失败");
      }
    };

    const login = async () => {
      if (!email.value || !code.value) {
        alert("请输入邮箱和验证码");
        return;
      }

      try {
        const result = await request.post("/login/authenticate", {
          email: email.value,
          code: code.value,
        });
        // 后端返回格式 ：
        // {
        //   "success": true,
        //   "message": "string",
        //   "user_id": 0,
        //   "access_token": "string",
        //   "token_type": "bearer"
        // }
        if (result.success) {
          //登录成功
          localStorage.setItem("access_token", result.access_token);
          localStorage.setItem("user_id", result.user_id);
          router.push("/");
        } else {
          alert(result.message || "登录失败");
        }
      } catch (err) {
        alert(err.response?.data?.message || "登录失败");
      }
    };

    // 组件销毁时，清除定时器
    const cleanup = () => {
      if (timer) clearInterval(timer)
    };
    window.addEventListener('beforeunload', cleanup)
    onUnmounted(() => {
      cleanup();
      window.removeEventListener('beforeunload', cleanup)
    });

    return {
      email,
      code,
      sendCode,
      login,
      sendingCode,
      countdownText,
    };
  },
};
</script>

<style scoped>
@import "../assets/css/login.css";
</style>


