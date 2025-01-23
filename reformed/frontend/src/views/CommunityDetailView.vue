<script setup lang="ts">
import { useAuth } from "@/composables/useAuth";
import PostForm from "@/components/PostForm.vue";
import ModalUsers from "@/components/ModalUsers.vue";
import ConfirmationDialog from "@/components/ConfirmationDialog.vue";
import { useCommunity } from "@/composables/useCommunity";
import config from "@/config";
import {useRoute} from "vue-router";


const {
  community,
  loading,
  error,
  hasAccess,
  showSubscriptionForm,
  showDeletePostDialog,
  showDeleteGroupDialog,
  selectedPostIndex,
  showModal,
  activeSubscribers,
  subscriberCount,
  months,
  isSubscribing,
  subscriptionError,
  newName,
  newDescription,
  isAdmin,
  onClick,
  onClose,
  subscribe,
  deletePost,
  fetchActiveSubscribers,
  deleteGroup,
  updateGroupDetails,
  updateAdminStatus,
} = useCommunity();


const route = useRoute()

async function generateGroupReport() {
  try {
    const response = await auth.authorizedRequest(
        `${config.backendUrl}/communities/${route.params.id}/report`,
        {
          method: "POST",
          data: { email: auth.getEmail() },
        }
    );
    alert(response.message);
  } catch (error) {
    console.error("Error generating group report:", error);
    alert("Failed to generate group report.");
  }
}

const auth = useAuth();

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
        <div class="price-display" v-if="community">
          <template v-if="community.price > 0">
            <p>Price per month: {{ community.price.toFixed(2) }} USD</p>
            <p>Total: {{ (community.price * months).toFixed(2) }} USD</p>
          </template>
          <p v-else class="free-label">This subscription is free!</p>
        </div>
      </form>
      <div v-if="isSubscribing">Processing subscription...</div>
      <div v-if="subscriptionError" class="error">{{ subscriptionError }}</div>
    </div>
    <div v-else>
      <h1>{{ community.name }}</h1>
      <p>{{ community.description }}</p>

      <!-- Admin Actions -->
      <div v-if="isAdmin">
        <h3>Update Group Details</h3>
        <form @submit.prevent="updateGroupDetails">
          <label for="newName">New Name:</label>
          <input type="text" id="newName" v-model="newName" placeholder="Enter new name" />
          <label for="newDescription">New Description:</label>
          <textarea id="newDescription" v-model="newDescription" placeholder="Enter new description"></textarea>
          <button type="submit">Update Group</button>
        </form>
        <button @click="showDeleteGroupDialog = true" class="delete-group-button">
          Delete Group
        </button>
        <button v-if="isAdmin" @click="generateGroupReport" class="generate-report-button">
          Generate Group Report
        </button>
      </div>

      <button @click="fetchActiveSubscribers">View Active Subscribers</button>
      <PostForm v-if="isAdmin" />

      <h2>Admins</h2>
      <ul>
        <li v-for="admin in community.admins" :key="admin._id">
          {{ admin.name }} ({{ admin.email }})
        </li>
      </ul>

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
          <button
              v-if="isAdmin"
              @click="onClick(index)"
              class="delete-post-button"
          >
            Delete Post
          </button>
        </li>
      </ul>

      <!-- Dialogy a modální okna -->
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

.price-display {
  margin: 15px 0;
  padding: 10px;
  background: #f8f8f8;
  border-radius: 4px;
}

.free-label {
  color: #2c3e50;
  font-weight: bold;
  font-size: 1.1em;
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