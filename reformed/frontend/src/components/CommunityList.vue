<template>
  <div class="community-list">
    <h1>Your Communities</h1>
    <ul>
      <li
          v-for="community in userCommunities"
          :key="community._id"
          class="highlighted"
      >
        <RouterLink :to="{ name: 'community-detail', params: { id: community._id } }">
          {{ community.name }}
        </RouterLink>
        <p>{{ community.description }}</p>
      </li>
    </ul>

    <h1>Other Communities</h1>
    <ul>
      <li
          v-for="community in otherCommunities"
          :key="community._id"
      >
        <RouterLink :to="{ name: 'community-detail', params: { id: community._id } }">
          {{ community.name }}
        </RouterLink>
        <p>{{ community.description }}</p>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

defineProps({
  userCommunities: Array,
  otherCommunities: Array
});


</script>

<style scoped>
.highlighted {
  font-weight: bold;
  color: green;
}
</style>
