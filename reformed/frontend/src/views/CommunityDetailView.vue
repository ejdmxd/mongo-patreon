<script setup lang="ts">
import { ref, onMounted } from "vue";
import { useAuth } from "@/composables/useAuth";
import { useRoute } from "vue-router";
import config from "@/config";

const route = useRoute();
const auth = useAuth();
const community = ref(null);
const loading = ref(true);
const error = ref(null);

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
      <h2>Admins</h2>
      <ul>
        <!-- Loop through populated admins -->
        <li v-for="admin in community.admins" :key="admin._id">
          {{ admin.name }} ({{ admin.email }})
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
