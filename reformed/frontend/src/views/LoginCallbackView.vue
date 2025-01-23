<template>
  <div class="callback-container">
    <div class="card">
      <div class="header-card">
        <h1>Welcome Back</h1>
      </div>

      <div class="content-section">
        <div v-if="auth.error" class="error-message">
          <span class="icon">!</span>
          {{ auth.error }}
        </div>

        <div v-if="auth.state.authenticated" class="success-message">
          <span class="icon">✓</span>
          Welcome, {{ auth.getUsername() }}!
        </div>

        <router-link to="/" class="btn btn-primary">Go to communities</router-link>
      </div>
    </div>
  </div>
</template>

<style scoped>
.callback-container {
  max-width: 500px;
  margin: 4rem auto;
  padding: 0 1rem;
}

.card {
  background: white;
  border-radius: 16px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.header-card {
  background: linear-gradient(135deg, #1da1f2, #1991da);
  color: white;
  padding: 2rem;
  text-align: center;
}

.content-section {
  padding: 2rem;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  align-items: center;
}

.error-message, .success-message {
  padding: 1rem;
  border-radius: 12px;
  display: flex;
  align-items: center;
  width: 100%;
}

.error-message {
  background: #fef2f2;
  color: #dc2626;
}

.success-message {
  background: #ecfdf5;
  color: #059669;
}

.icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  margin-right: 0.75rem;
  font-weight: bold;
}

.btn {
  text-decoration: none;
  padding: 0.75rem 1.5rem;
  border-radius: 20px;
  font-weight: 600;
  transition: all 0.2s;
}

.btn-primary {
  background: #1da1f2;
  color: white;
}

.btn-primary:hover {
  background: #1991da;
  transform: translateY(-1px);
}
</style>


<script setup lang="ts">
import { useAuth } from '@/composables/useAuth';
import { onMounted } from 'vue';

const auth = useAuth();

onMounted(async () => {
  const currentUrl = window.location.href;
  await auth.handleCallback(currentUrl);
});
</script>
