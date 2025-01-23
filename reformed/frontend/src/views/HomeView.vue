<script setup lang="ts">
import {computed, onMounted, ref} from "vue";
import config from "@/config";
import {useStatusService} from "@/composables/useStatusService";
import {useAuth} from "@/composables/useAuth";
import CommunityList from "@/components/CommunityList.vue";
import {socketStore} from "@/composables/socketStore.ts";





const auth = useAuth();
const allCommunities = ref([]);
const userCommunities = ref([]);

const otherCommunities = computed(() => {
  const userCommunityIds = new Set(userCommunities.value.map((c: any) => c._id));
  return allCommunities.value.filter((community: any) => !userCommunityIds.has(community._id));
});

const uniqueNotifications = computed(() => {
  const seen = new Set();
  return socketStore.notifications.value.filter(notification => {
    const key = `${notification.author}-${notification.message}`;
    if (seen.has(key)) {
      return false;
    }
    seen.add(key);
    return true;
  });
});

async function fetchUserCommunities() {
  try {
    const response = await auth.authorizedRequest(config.backendUrl + "/subscriptions/user", {
      method: "POST",
      data: { email: auth.getEmail() },
    });
    userCommunities.value = response;
  } catch (error) {
    console.error("Error fetching user's communities:", error);
  }
}

async function fetchAllCommunities() {
  try {
    const response = await auth.authorizedRequest(config.backendUrl + "/communities");
    allCommunities.value = response;
  } catch (error) {
    console.error("Error fetching all communities:", error);
  }
}





onMounted(async () => {
  await fetchUserCommunities();
  await fetchAllCommunities();
  await socketStore.init()


  userCommunities.value.forEach(community => {
    socketStore.subscribeToCommunity(community._id);
  });
})


</script>

<template>
  <main class="dashboard-container">
    <!-- Notifications Section -->
    <div class="card notification-card" v-if="uniqueNotifications.length > 0">
      <div class="header-card">
        <h2>New Posts</h2>
      </div>
      <div class="notification-list">
        <div v-for="(notification, index) in uniqueNotifications"
             :key="index"
             class="notification-item">
          <div class="notification-author">{{ notification.author }}</div>
          <div class="notification-message">{{ notification.message }}</div>
        </div>
      </div>
    </div>

    <!-- Communities Section -->
    <div class="communities-section">
      <CommunityList :userCommunities="userCommunities" :otherCommunities="otherCommunities" />
    </div>

    <!-- Aircraft Section -->
    <div class="card">
      <div class="action-section">
        <button @click="socketStore.getService().send('Hi, backend!')" class="btn btn-primary">
          Send Test Message
        </button>
      </div>
    </div>
  </main>
</template>

<style scoped>
.dashboard-container {
  max-width: 1000px;
  margin: 2rem auto;
  padding: 0 1rem;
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

.header-card h1, .header-card h2 {
  margin: 0;
  font-weight: 700;
}

.notification-card {
  background: white;
}

.notification-list {
  padding: 1rem;
}

.notification-item {
  padding: 1rem;
  margin-bottom: 0.5rem;
  background: #f7f9f9;
  border-radius: 12px;
  transition: background-color 0.2s;
}

.notification-item:hover {
  background: #edf3f3;
}

.notification-author {
  font-weight: 600;
  color: #1da1f2;
  margin-bottom: 0.25rem;
}

.notification-message {
  color: #536471;
}



.aircraft-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
}


.detail-separator {
  margin: 0 0.5rem;
  color: #cfd9de;
}

.location-info {
  background: #f7f9f9;
  padding: 1rem;
  border-radius: 12px;
  margin-top: 1rem;
}

.location-header {
  font-weight: 600;
  color: #0f1419;
  margin-bottom: 0.5rem;
}

.coordinates {
  color: #536471;
  margin-bottom: 0.25rem;
}

.timestamp {
  font-size: 0.875rem;
  color: #536471;
}

.action-section {
  padding: 1.5rem;
  border-top: 1px solid #eee;
}

.btn {
  border: none;
  border-radius: 20px;
  padding: 0.75rem 1.5rem;
  font-weight: 600;
  cursor: pointer;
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

.btn-primary:active {
  transform: translateY(0);
}

@media (max-width: 640px) {
  .dashboard-container {
    margin: 1rem auto;
  }


}
</style>
