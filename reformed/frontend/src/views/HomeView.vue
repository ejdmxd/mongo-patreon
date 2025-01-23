<script setup lang="ts">
import {type Aircraft} from "@/model/Aircraft";
import {computed, onMounted, ref} from "vue";
import config from "@/config";
import {useStatusService} from "@/composables/useStatusService";
import type {AircraftStatus} from "@/model/AircraftStatus";
import {useAuth} from "@/composables/useAuth";
import CommunityList from "@/components/CommunityList.vue";
import {socketStore} from "@/composables/socketStore.ts";


const aircrafts = ref<Array<Aircraft>>([])
const statuses = ref<Map<string, AircraftStatus>>(new Map())
const statusService = useStatusService()

async function fetchData() {
  const response = await auth.authorizedRequest(config.backendUrl + "/aircrafts")
  aircrafts.value = response
}

const auth = useAuth();
const allCommunities = ref([]);
const userCommunities = ref([]);

const otherCommunities = computed(() => {
  const userCommunityIds = new Set(userCommunities.value.map((c: any) => c._id));
  return allCommunities.value.filter((community: any) => !userCommunityIds.has(community._id));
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

function processStatus(status: AircraftStatus) {
  console.log('Received new status:', status)
  statuses.value.set(status.aircraftId, status)
}




const notifications = ref<Array<{author: string, message: string}>>([]);

function handleNewPost(post: { author: string, message: string }) {
  console.log('Received new community post:', post);
  notifications.value.unshift({
    author: post.author,
    message: post.message
  });
}

onMounted(async () => {
  await fetchUserCommunities();
  await fetchAllCommunities();
  await fetchData();
  await socketStore.init()

  // Subscribe to aircraft updates
  aircrafts.value.forEach(aircraft => {
    statusService.subscribeToAircraft(aircraft._id, processStatus)
  });

  // Subscribe to community updates
  userCommunities.value.forEach(community => {
    statusService.subscribeToCommunity(community._id, handleNewPost);
  });

  console.log('User Communities:', userCommunities.value);
  userCommunities.value.forEach(community => {
    console.log('Subscribing to community:', community._id);
    statusService.subscribeToCommunity(community._id, handleNewPost);
  });
})
</script>

<template>
  <main>
    <<div class="notifications" v-if="notifications.length > 0">
    <h2>New Posts</h2>
    <div v-for="(notification, index) in notifications"
         :key="index"
         class="notification">
      <strong>{{ notification.author }}</strong>: {{ notification.message }}
    </div>
  </div>

    <div class="community-list">
      <CommunityList :userCommunities="userCommunities" :otherCommunities="otherCommunities" />
    </div>
    <h1>Aircrafts</h1>
    <div v-for="aircraft in aircrafts" :key="aircraft.name">
      <h3>{{ aircraft.name }}</h3>
      <p>{{ aircraft.model}}, {{ aircraft.capacity }} seats, {{ aircraft.rangeKm }} km</p>
      <p v-if="statuses.has(aircraft._id)">
        Current location:
        {{ statuses.get(aircraft._id)!.latitude }}
        {{ statuses.get(aircraft._id)!.longitude }}
        ({{ new Date(statuses.get(aircraft._id)!.timestamp).toLocaleString() }})
      </p>
    </div>
    <hr/>
    <button @click="statusService.send('Hi, backend!')">Send test message</button>
  </main>
</template>

<style scoped>
.notifications {
  max-width: 600px;
  margin: 20px auto;
  padding: 15px;
  background: #f5f5f5;
  border-radius: 8px;
}

.notification {
  padding: 10px;
  margin: 5px 0;
  background: white;
  border-radius: 4px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
}
</style>