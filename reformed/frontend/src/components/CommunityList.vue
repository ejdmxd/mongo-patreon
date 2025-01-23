<template>
  <div class="community-list">
    <div class="card">
      <div class="header-card">
        <h2>Your Communities</h2>
      </div>
      <div class="community-grid">
        <RouterLink
            v-for="community in userCommunities"
            :key="community._id"
            :to="{ name: 'community-detail', params: { id: community._id } }"
            class="community-card user-community"
        >
          <h3>{{ community.name }}</h3>
          <p>{{ community.description }}</p>
        </RouterLink>
      </div>
    </div>

    <div class="card">
      <div class="header-card">
        <h2>Discover Communities</h2>
      </div>
      <div class="community-grid">
        <RouterLink
            v-for="community in otherCommunities"
            :key="community._id"
            :to="{ name: 'community-detail', params: { id: community._id } }"
            class="community-card"
        >
          <h3>{{ community.name }}</h3>
          <p>{{ community.description }}</p>
        </RouterLink>
      </div>
    </div>
  </div>
</template>

<style scoped>
.community-list {
  display: flex;
  flex-direction: column;
  gap: 2rem;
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
  padding: 1.5rem 2rem;
}

.header-card h2 {
  margin: 0;
}

.community-grid {
  padding: 1.5rem;
  display: grid;
  gap: 1rem;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
}

.community-card {
  padding: 1.5rem;
  border-radius: 12px;
  text-decoration: none;
  color: inherit;
  border: 1px solid #eee;
  transition: all 0.2s;
}

.community-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
}

.user-community {
  background: #f7f9f9;
  border-color: #1da1f2;
}

.community-card h3 {
  color: #1da1f2;
  margin: 0 0 0.5rem 0;
}

.community-card p {
  color: #536471;
  margin: 0;
  font-size: 0.9rem;
}
</style>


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
