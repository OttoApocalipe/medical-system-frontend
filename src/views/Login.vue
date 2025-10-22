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
import { ref } from "vue";
import axios from "axios";
import { useRouter } from "vue-router";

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
        await axios.post("/api/login/send-code", { email: email.value });
        alert("验证码已发送，请注意查收");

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
        sendingCode.value = false;
        alert(err.response?.data?.detail || "发送验证码失败");
      }
    };

    const login = async () => {
      if (!email.value || !code.value) {
        alert("请输入邮箱和验证码");
        return;
      }

      try {
        const result = await axios.post("/api/login/authenticate", {
          email: email.value,
          code: code.value,
        });

        if (result.data.success) {
          //登录成功
          localStorage.setItem("isLoggedIn", "true");
          localStorage.setItem("user_id", result.data.user_id);
          router.push("/");
        } else {
          alert(result.data.message || "登录失败");
        }
      } catch (err) {
        alert(err.response?.data?.detail || "登录失败");
      }
    };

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


