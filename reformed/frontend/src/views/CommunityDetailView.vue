<script setup lang="ts">
import { ref, onMounted, computed } from "vue";
import { useAuth } from "@/composables/useAuth";
import { useRoute } from "vue-router";
import config from "@/config";
import PostForm from "@/components/PostForm.vue";
import ModalUsers from "@/components/ModalUsers.vue";
import ConfirmationDialog from "@/components/ConfirmationDialog.vue";
import router from "@/router";

console.log("CommunityDetail component loaded");
const route = useRoute();
const auth = useAuth();
const community = ref(null);
const loading = ref(true);
const error = ref(null);
const hasAccess = ref(false);
const showSubscriptionForm = ref(false);

let showDeletePostDialog = ref(false);
const showDeleteGroupDialog = ref(false);
const selectedPostIndex = ref<number>(-1);

const showModal = ref(false);
const activeSubscribers = ref([]);
const subscriberCount = computed(() => activeSubscribers.value.length);

const months = ref(1);
const isSubscribing = ref(false);
const subscriptionError = ref(null);

const onClick = (index: number) => {
  selectedPostIndex.value = index;
  showDeletePostDialog.value = true;
};

const onClose = () => {
  showDeletePostDialog.value = false;
  selectedPostIndex.value = -1;

};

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
    showSubscriptionForm.value = false;
    await checkAccess();
  } catch (err) {
    console.error("Error creating subscription:", err);
    subscriptionError.value = "Failed to create subscription.";
  } finally {
    isSubscribing.value = false;
  }
};

const deletePost = async () => {
  if (selectedPostIndex.value === -1) {
    console.error("No post selected for deletion.");
    return;
  }

  try {
    const response = await auth.authorizedRequest(
        `${config.backendUrl}/communities/${route.params.id}/posts`,
        {
          method: "DELETE",
          data: { index: selectedPostIndex.value },
        }
    );

    alert("Post deleted successfully.");

    community.value.posts.splice(selectedPostIndex.value, 1);
  } catch (err) {
    console.error("Error deleting post:", err);
  } finally {
    showDeletePostDialog.value = false;
    selectedPostIndex.value = -1;
  }
};

const fetchActiveSubscribers = async () => {
  try {
    const response = await auth.authorizedRequest(
        `${config.backendUrl}/communities/users/${route.params.id}`
    );
    activeSubscribers.value = response;
    showModal.value = true;
  } catch (err) {
    console.error("Error fetching active subscribers:", err);
    alert("Failed to fetch active subscribers.");
  }
};



const deleteGroup = async () => {
  try {
    await auth.authorizedRequest(`${config.backendUrl}/communities/${route.params.id}`, { method: "DELETE" });

    alert("Group deleted successfully.");

    router.push("/");
  } catch (err) {
    console.error("Error deleting group:", err);
  } finally {
    showDeleteGroupDialog.value = false;
  }
};

const updateGroupDetails = async (name, description) => {
  try {
    await auth.authorizedRequest(`${config.backendUrl}/communities/${route.params.id}/details`, {
      method: "PUT",
      data: { name, description },
    });

    alert("Group details updated successfully.");

    const response = await auth.authorizedRequest(config.backendUrl + `/communities/${route.params.id}`);
    community.value = response;

  } catch (err) {
    console.error("Error updating group details:", err);
  }
};

const updateAdminStatus = async (email: string, action: "add" | "remove") => {
  try {
    console.log(`Updating admin status for ${email} with action: ${action}`);

    await auth.authorizedRequest(`${config.backendUrl}/communities/${route.params.id}/admins`, {
      method: "PUT",
      data: { email, action },
    });

    alert(`User ${action === "add" ? "added as" : "removed from"} admin successfully.`);

    await fetchActiveSubscribers();
  } catch (err) {
    console.error(`Error updating admin status for ${email}:`, err);
    alert("Failed to update admin status.");
  }
};


const isAdmin = computed(() => {
  console.log("Checking if user is admin");
  if (!community.value || !auth.state.user) return false;
  const userEmail = auth.getEmail();
  const adminCheck = community.value.admins.some((admin) => admin.email === userEmail);
  console.log("Admin check result:", adminCheck);
  return adminCheck;
});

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
    await checkAccess(); 

    if (!hasAccess.value) {
      console.log("User does not have access, showing subscription form");
      showSubscriptionForm.value = true;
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
      <!-- Admin Actions -->
      <div v-if="isAdmin">
        <!-- Update Group Details -->
        <h3>Update Group Details</h3>
        <form @submit.prevent="updateGroupDetails(newName, newDescription)">
          <label for="newName">New Name:</label>
          <input type="text" id="newName" v-model="newName" placeholder="Enter new name" />

          <label for="newDescription">New Description:</label>
          <textarea id="newDescription" v-model="newDescription" placeholder="Enter new description"></textarea>

          <button type="submit">Update Group</button>
        </form>

        <!-- Delete Group Button -->
        <button @click="showDeleteGroupDialog = true" class="delete-group-button">
          Delete Group
        </button>
      </div>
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
      <!-- List of Posts -->
      <h2>Posts</h2>
      <ul>
        <li v-for="(post, index) in community.posts" :key="index">
          <p>{{ post.content.text }}</p>
          <img
              v-for="media in post.content.media"
              :src="media"
              :key="media"
              alt="Post Media"
              class="post-media"
          />
          <!-- Delete Post Button -->
          <button
              v-if="isAdmin"
              @click="onClick(index)"
              class="delete-post-button"
          >
            Delete Post
          </button>
        </li>
      </ul>


      <ConfirmationDialog
          :visible="showDeletePostDialog"
          message="Are you sure you want to delete this post?"
          @confirm="deletePost"
          @close="onClose"
      />
      <ConfirmationDialog
          :visible="showDeleteGroupDialog"
          message="Are you sure you want to delete this group? This action cannot be undone."
          @confirm="deleteGroup"
          @close="showDeleteGroupDialog = false"
      />
      <ModalUsers :visible="showModal" @close="showModal = false">
        <h3>Active Subscribers ({{ subscriberCount }})</h3>
        <ul>
          <li v-for="subscriber in activeSubscribers" :key="subscriber._id">
            {{ subscriber.name }} ({{ subscriber.email }})
            <span v-if="subscriber.isAdmin" class="admin-icon">⭐</span>
            <span v-if="subscriber.email === auth.getEmail()"> (You)</span>

            <button
                v-if="isAdmin && subscriber.email !== auth.getEmail() && !subscriber.isAdmin"
                @click="updateAdminStatus(subscriber.email, 'add')"
                class="add-admin-button"
            >
              Add as Admin
            </button>

            <button
                v-if="isAdmin && subscriber.email !== auth.getEmail() && subscriber.isAdmin"
                @click="updateAdminStatus(subscriber.email, 'remove')"
                class="remove-admin-button"
            >
              Remove as Admin
            </button>
          </li>
        </ul>
        <button @click="showModal = false">Close</button>
    </ModalUsers>
    </div>
  </div>
</template>


<style scoped>
.admin-icon {
  color: gold;
  font-weight: bold;
  margin-left: 5px;
}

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
