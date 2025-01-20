<script setup lang="ts">
import {ref, onMounted, computed} from "vue";
import { useAuth } from "@/composables/useAuth";
import { useRoute } from "vue-router";
import config from "@/config";
import PostForm from "@/components/PostForm.vue";

const route = useRoute();
const auth = useAuth();
const community = ref(null);
const loading = ref(true);
const error = ref(null);

// Check if the logged-in user is an admin based on email
const isAdmin = computed(() => {
  if (!community.value || !auth.state.user) return false;
  const userEmail = auth.getEmail(); // Get logged-in user's email
  return community.value.admins.some((admin) => admin.email === userEmail); // Compare emails
});

onMounted(async () => {
  try {
    const response = await auth.authorizedRequest(config.backendUrl + `/communities/${route.params.id}`);
    community.value = response;
  } catch (err) {
    console.error("Error fetching community details:", err);
    error.value = "Failed to load community details.";
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <div class="community-detail">
    <div v-if="loading">Loading...</div>
    <div v-else-if="error">{{ error }}</div>
    <div v-else>
      <h1>{{ community.name }}</h1>
      <p>{{ community.description }}</p>

      <PostForm v-if="isAdmin" />

      <h2>Admins</h2>
      <ul>
        <li v-for="admin in community.admins" :key="admin._id">
          {{ admin.name }} ({{ admin.email }})
        </li>
      </ul>
      <h2>Posts</h2>
      <ul>
        <li v-for="post in community.posts" :key="post._id">
          <p>{{ post.content.text }}</p>
          <img v-for="media in post.content.media" :src="media" :key="media" alt="Post Media" />
        </li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.community-detail {
  max-width: 800px;
  margin: auto;
  padding: 20px;
}

h1 {
  font-size: 2em;
}

h2 {
  margin-top: 20px;
}

ul {
  list-style-type: none;
  padding: 0;
}

li {
  margin-bottom: 10px;
}
</style>
