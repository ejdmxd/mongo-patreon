<script setup lang="ts">
import { ref, onMounted, computed } from "vue";
import { useAuth } from "@/composables/useAuth";
import { useRoute } from "vue-router";
import config from "@/config";
import PostForm from "@/components/PostForm.vue";
import ModalUsers from "@/components/ModalUsers.vue";

console.log("CommunityDetail component loaded"); // Log when the component is loaded

const route = useRoute();
const auth = useAuth();
const community = ref(null);
const loading = ref(true);
const error = ref(null);
const hasAccess = ref(false); // Track if the user has access
const showSubscriptionForm = ref(false); // Show subscription form if no access


const showModal = ref(false);
const activeSubscribers = ref([]);
const subscriberCount = computed(() => activeSubscribers.value.length);

// Subscription logic
const months = ref(1); // Default subscription duration
const isSubscribing = ref(false);
const subscriptionError = ref(null);

const subscribe = async () => {
  console.log("Subscribe function called");
  isSubscribing.value = true;
  subscriptionError.value = null;

  try {
    console.log("Sending subscription request", {
      email: auth.getEmail(),
      communityId: route.params.id,
      months: months.value,
    });

    await auth.authorizedRequest(config.backendUrl + "/subscriptions", {
      method: "POST",
      data: {
        email: auth.getEmail(),
        communityId: route.params.id,
        months: months.value,
      },
    });

    console.log("Subscription successful");
    alert("Subscription successful!");
    showSubscriptionForm.value = false; // Hide form after subscription
    await checkAccess(); // Re-check access after subscribing
  } catch (err) {
    console.error("Error creating subscription:", err);
    subscriptionError.value = "Failed to create subscription.";
  } finally {
    isSubscribing.value = false;
  }
};


const fetchActiveSubscribers = async () => {
  console.log("Fetching active subscribers...");

  try {
    const response = await auth.authorizedRequest(
        `${config.backendUrl}/communities/users/${route.params.id}`
    );
    activeSubscribers.value = response;
    console.log("Active subscribers fetched:", response);
    showModal.value = true;
  } catch (err) {
    console.error("Error fetching active subscribers:", err);
    alert("Failed to fetch active subscribers.");
  }
};


// Check if the logged-in user is an admin based on email
const isAdmin = computed(() => {
  console.log("Checking if user is admin");
  if (!community.value || !auth.state.user) return false;
  const userEmail = auth.getEmail(); // Get logged-in user's email
  const adminCheck = community.value.admins.some((admin) => admin.email === userEmail);
  console.log("Admin check result:", adminCheck);
  return adminCheck; // Compare emails
});

// Check access to the community
const checkAccess = async () => {
  console.log("checkAccess function called");

  try {
    if (isAdmin.value) {
      console.log("User is an admin, granting access");
      hasAccess.value = true;
      return;
    }

    console.log("Sending check-access request", {
      email: auth.getEmail(),
      communityId: route.params.id,
    });

    const response = await auth.authorizedRequest(config.backendUrl + "/check-access", {
      method: "POST",
      data: {
        email: auth.getEmail(),
        communityId: route.params.id,
      },
    });

    console.log("Check-access response:", response);
    hasAccess.value = response.hasAccess;
  } catch (err) {
    console.error("Error checking access:", err);
    error.value = "Failed to check access.";
  }
};

onMounted(async () => {
  console.log("onMounted lifecycle hook triggered");

  try {
    await checkAccess(); // Check if the user has access

    if (!hasAccess.value) {
      console.log("User does not have access, showing subscription form");
      showSubscriptionForm.value = true; // Show subscription form if no access
      return;
    }

    console.log("Fetching community details for ID:", route.params.id);

    const response = await auth.authorizedRequest(config.backendUrl + `/communities/${route.params.id}`);
    console.log("Community details fetched:", response);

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
    <div v-else-if="showSubscriptionForm">
      <h2>Subscription Required</h2>
      <p>You need a subscription to join this community.</p>
      <form @submit.prevent="subscribe">
        <label for="months">Select Duration (Months):</label>
        <input type="number" id="months" v-model="months" min="1" />

        <button type="submit">Subscribe</button>
      </form>
      <div v-if="isSubscribing">Processing subscription...</div>
      <div v-if="subscriptionError" class="error">{{ subscriptionError }}</div>
    </div>
    <div v-else>
      <h1>{{ community.name }}</h1>
      <p>{{ community.description }}</p>
      <!-- Button to view active subscribers -->
      <button @click="fetchActiveSubscribers">View Active Subscribers</button>

      <!-- Allow admins to post -->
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
      <ModalUsers :visible="showModal" @close="showModal = false">
        <h3>Active Subscribers ({{ subscriberCount }})</h3>
        <ul>
          <li v-for="subscriber in activeSubscribers" :key="subscriber._id">
            {{ subscriber.name }} ({{ subscriber.email }})
          </li>
        </ul>
        <button @click="showModal = false">Close</button>
      </ModalUsers>
    </div>
  </div>
</template>


<style scoped>
.community-detail {
  max-width: 800px;
  margin: auto;
}

h1 {
  font-size: 2em;
}

h2 {
  margin-top: 20px;
}

ul {
  list-style-type: none;
}

li {
  margin-bottom: 10px;
}

.error {
  color: red;
}
</style>
