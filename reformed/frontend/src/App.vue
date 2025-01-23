<script setup lang="ts">
import { RouterLink, RouterView } from 'vue-router';
import { useAuth } from "@/composables/useAuth";
import { onMounted, ref } from "vue";

const loading = ref(true);
const auth = useAuth();

onMounted(async () => {
  await auth.init();
  loading.value = false;
});
</script>

<template>
  <div v-if="loading" class="loading-container">
    <div class="spinner"></div>
    <p>Loading...</p>
  </div>
  <div v-else>
    <header>
      <nav class="navbar">
        <div class="nav-links">
          <RouterLink v-if="auth.state.authenticated"
                      to="/"
                      class="nav-link">Home</RouterLink>
          <RouterLink to="/about"
                      class="nav-link">About</RouterLink>
          <RouterLink v-if="auth.state.authenticated"
                      to="/add-community"
                      class="nav-link">Create Community</RouterLink>
        </div>

        <div class="login-container">
          <button
              v-if="!auth.state.authenticated"
              @click="auth.login()"
              class="login-button"
          >
            Log in
          </button>
          <div v-else>
            <p class="welcome-message">Welcome, {{ auth.getEmail() }}!</p>
            <button @click="auth.logout()" class="logout-button">Log out</button>
          </div>
        </div>
      </nav>
    </header>

    <main class="content">
      <RouterView />
    </main>
  </div>
</template>

<style scoped>
/* Reset and Base Styles */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

.logout-button {
  padding: 10px 25px;
  background-color: #e74c3c; /* Red color */
  color: white;
  border: none;
  border-radius: 25px;
  cursor: pointer;
  font-size: 1rem;
  transition: background-color 0.3s, transform 0.2s;
}

.logout-button:hover {
  background-color: #c0392b;
  transform: translateY(-2px);
}


body, html, #app {
  height: 100%;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}

/* Loading Styles */
.loading-container {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  height: 100vh;
  background-color: #f0f4f8;
}

.spinner {
  border: 8px solid #e0e0e0;
  border-top: 8px solid #3498db;
  border-radius: 50%;
  width: 60px;
  height: 60px;
  animation: spin 1s linear infinite;
  margin-bottom: 20px;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* Navbar Styles */
header {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  background-color: #1E90FF; /* Vibrant Blue */
  padding: 20px 40px; /* Increased vertical padding for taller navbar */
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  z-index: 1000;
}

.navbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.nav-links {
  display: flex;
  align-items: center;
}

.nav-link {
  color: #ffffff;
  text-decoration: none;
  margin: 0 20px;
  font-size: 1.2rem;
  transition: color 0.3s;
}

.nav-link:hover {
  color: #ffdd57; /* Optional: Change link color on hover */
}

/* Centered Login Button */
.login-container {
  display: flex;
  align-items: center;
  justify-content: center;
}

.login-button {
  padding: 10px 25px;
  background-color: #FF8C00; /* Orange Color */
  color: white;
  border: none;
  border-radius: 25px;
  cursor: pointer;
  font-size: 1rem;
  transition: background-color 0.3s, transform 0.2s;
}

.login-button:hover {
  background-color: #e67e22;
  transform: translateY(-2px);
}

.welcome-message {
  color: #f1c40f;
  font-size: 1rem;
}

/* Main Content Styles */
.content {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 100px 20px 40px; /* Added top padding to account for fixed navbar */
  background-color: #ecf0f1;
  min-height: 100vh;
}

.router-view {
  width: 100%;
  flex-grow: 1;
}

@media (max-width: 768px) {
  header {
    padding: 15px 20px;
  }

  .nav-link {
    margin: 0 10px;
    font-size: 1rem;
  }

  .login-button {
    padding: 8px 20px;
    font-size: 0.9rem;
  }

  .content {
    padding: 80px 15px 30px;
  }
}
</style>
