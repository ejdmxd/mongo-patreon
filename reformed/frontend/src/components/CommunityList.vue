<template>
  <div class="community-list">
    <h1>Communities</h1>
    <ul>
      <li v-for="community in communities" :key="community._id">
        <RouterLink :to="{ name: 'community-detail', params: { id: community._id } }">
          {{ community.name }}
        </RouterLink>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
import { useAuth } from "@/composables/useAuth";
import config from "@/config";

const auth = useAuth();
const communities = ref([]);

onMounted(async () => {
  try {
    const response = await auth.authorizedRequest(config.backendUrl + "/communities");
    communities.value = response;
  } catch (error) {
    console.error("Error fetching communities:", error);
  }
});
</script>

<style scoped>
.community-list {
  max-width: 800px;
  margin: auto;
}

ul {
  list-style-type: none;
}

li {
  margin-bottom: 10px;
}
</style>
