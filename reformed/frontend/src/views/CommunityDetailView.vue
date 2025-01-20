<script setup lang="ts">
import { ref, onMounted, computed } from "vue";
import { useAuth } from "@/composables/useAuth";
import { useRoute } from "vue-router";
import config from "@/config";
import PostForm from "@/components/PostForm.vue";

const route = useRoute();
const auth = useAuth();
const community = ref(null);
const loading = ref(true);
const error = ref(null);
const hasAccess = ref(false); // Track if the user has access
const showSubscriptionForm = ref(false); // Show subscription form if no access


// Subscription logic
const months = ref(1); // Default subscription duration
const isSubscribing = ref(false);
const subscriptionError = ref(null);

const subscribe = async () => {
  isSubscribing.value = true;
  subscriptionError.value = null;

  try {
    await auth.authorizedRequest(config.backendUrl + "/subscriptions", {
      method: "POST",
      data: {
        userId: auth.state.user.id,
        communityId: route.params.id,
        months: months.value,
      },
    });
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


// Check if the logged-in user is an admin based on email
const isAdmin = computed(() => {
  if (!community.value || !auth.state.user) return false;
  const userEmail = auth.getEmail(); // Get logged-in user's email
  return community.value.admins.some((admin) => admin.email === userEmail); // Compare emails
});

// Check access to the community
const checkAccess = async () => {
  try {
    if (isAdmin) {
      hasAccess.value = true;
      return;
    }else{

      const response = await auth.authorizedRequest(config.backendUrl + "/check-access", {
        method: "POST",
        data: {
          userId: auth.state.user.id,
          communityId: route.params.id,
        },
      });

      hasAccess.value = response.hasAccess;

    }
  } catch (err) {
    console.error("Error checking access:", err);
    error.value = "Failed to check access.";
  }
};


onMounted(async () => {
  try {
    await checkAccess(); // Check if the user has access

    if (!hasAccess.value) {
      showSubscriptionForm.value = true; // Show subscription form if no access
      return;
    }

    // Fetch community details if the user has access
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
