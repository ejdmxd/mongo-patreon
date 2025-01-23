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
    <!-- Loading and Error States -->
    <div v-if="loading" class="status-card">Loading...</div>
    <div v-else-if="error" class="status-card error">{{ error }}</div>

    <!-- Subscription Form -->
    <div v-else-if="showSubscriptionForm" class="card subscription-card">
      <h2>Subscription Required</h2>
      <p>You need a subscription to join this community.</p>
      <form @submit.prevent="subscribe" class="subscription-form">
        <div class="form-group">
          <label for="months">Select Duration (Months):</label>
          <input type="number" id="months" v-model="months" min="1" class="input-rounded" />
        </div>
        <button type="submit" class="btn btn-primary">Subscribe</button>

        <div class="price-display" v-if="community">
          <template v-if="community.price > 0">
            <p>Price per month: {{ community.price.toFixed(2) }} USD</p>
            <p>Total: {{ (community.price * months).toFixed(2) }} USD</p>
          </template>
          <p v-else class="free-label">This subscription is free!</p>
        </div>
      </form>
      <div v-if="isSubscribing" class="status-text">Processing subscription...</div>
      <div v-if="subscriptionError" class="error-text">{{ subscriptionError }}</div>
    </div>

    <!-- Main Content -->
    <div v-else class="community-content">
      <div class="header-card">
        <h1>{{ community.name }}</h1>
        <p>{{ community.description }}</p>
      </div>

      <!-- Admin Actions -->
      <div v-if="isAdmin" class="card admin-card">
        <h3>Update Group Details</h3>
        <form @submit.prevent="updateGroupDetails" class="admin-form">
          <div class="form-group">
            <label for="newName">New Name:</label>
            <input type="text" id="newName" v-model="newName" class="input-rounded" placeholder="Enter new name" />
          </div>
          <div class="form-group">
            <label for="newDescription">New Description:</label>
            <textarea id="newDescription" v-model="newDescription" class="input-rounded" placeholder="Enter new description"></textarea>
          </div>
          <div class="button-group">
            <button type="submit" class="btn btn-primary">Update Group</button>
            <button @click="showDeleteGroupDialog = true" class="btn btn-danger">Delete Group</button>
            <button @click="generateGroupReport" class="btn btn-secondary">Generate Report</button>
          </div>
        </form>
      </div>

      <button @click="fetchActiveSubscribers" class="btn btn-outline">View Active Subscribers</button>

      <PostForm v-if="isAdmin" />

      <!-- Admins Section -->
      <div class="card">
        <h2>Admins</h2>
        <ul class="admin-list">
          <li v-for="admin in community.admins" :key="admin._id" class="admin-item">
            {{ admin.name }} ({{ admin.email }})
          </li>
        </ul>
      </div>

      <!-- Posts Section -->
      <div class="card">
        <h2>Posts</h2>
        <ul class="posts-list">
          <li v-for="(post, index) in community.posts" :key="index" class="post-card">
            <p>{{ post.content.text }}</p>
            <div class="media-grid">
              <img v-for="media in post.content.media" :src="media" :key="media" alt="Post Media" class="post-media" />
            </div>
            <button v-if="isAdmin" @click="onClick(index)" class="btn btn-danger-outline">Delete Post</button>
          </li>
        </ul>
      </div>

      <!-- Existing Dialogs -->
      <ConfirmationDialog :visible="showDeletePostDialog" message="Are you sure you want to delete this post?" @confirm="deletePost" @close="onClose" />
      <ConfirmationDialog :visible="showDeleteGroupDialog" message="Are you sure you want to delete this group? This action cannot be undone." @confirm="deleteGroup" @close="showDeleteGroupDialog = false" />

      <!-- Users Modal -->
      <ModalUsers :visible="showModal" @close="showModal = false">
        <div class="modal-content">
          <h3>Active Subscribers ({{ subscriberCount }})</h3>
          <ul class="subscribers-list">
            <li v-for="subscriber in activeSubscribers" :key="subscriber._id" class="subscriber-item">
              {{ subscriber.name }} ({{ subscriber.email }})
              <span v-if="subscriber.isAdmin" class="admin-badge">⭐</span>
              <span v-if="subscriber.email === auth.getEmail()" class="user-badge">You</span>
              <div class="admin-actions" v-if="isAdmin && subscriber.email !== auth.getEmail()">
                <button v-if="!subscriber.isAdmin" @click="updateAdminStatus(subscriber.email, 'add')" class="btn btn-small btn-primary">Add as Admin</button>
                <button v-else @click="updateAdminStatus(subscriber.email, 'remove')" class="btn btn-small btn-danger">Remove Admin</button>
              </div>
            </li>
          </ul>
          <button @click="showModal = false" class="btn btn-secondary">Close</button>
        </div>
      </ModalUsers>
    </div>
  </div>
</template>

<style scoped>
.community-detail {
  max-width: 800px;
  margin: 2rem auto;
  padding: 0 1rem;
}

.card {
  background: white;
  border-radius: 16px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  padding: 1.5rem;
  margin-bottom: 1.5rem;
}

.header-card {
  background: linear-gradient(135deg, #1da1f2, #1991da);
  color: white;
  border-radius: 16px;
  padding: 2rem;
  margin-bottom: 1.5rem;
}

.btn {
  border: none;
  border-radius: 20px;
  padding: 0.5rem 1rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-primary {
  background: #1da1f2;
  color: white;
}

.btn-danger {
  background: #e0245e;
  color: white;
}

.btn-secondary {
  background: #657786;
  color: white;
}

.btn-outline {
  border: 2px solid #1da1f2;
  color: #1da1f2;
  background: transparent;
}

.input-rounded {
  border: 1px solid #cfd9de;
  border-radius: 20px;
  padding: 0.5rem 1rem;
  width: 100%;
}

.post-card {
  border: 1px solid #eee;
  border-radius: 16px;
  padding: 1rem;
  margin-bottom: 1rem;
}

.media-grid {
  display: grid;
  grid-gap: 0.5rem;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  margin: 1rem 0;
}

.post-media {
  width: 100%;
  border-radius: 12px;
  object-fit: cover;
}

.admin-badge {
  background: #ffdc5d;
  border-radius: 12px;
  padding: 0.2rem 0.5rem;
  margin-left: 0.5rem;
}

.user-badge {
  background: #e8f5fd;
  color: #1da1f2;
  border-radius: 12px;
  padding: 0.2rem 0.5rem;
  margin-left: 0.5rem;
}

.form-group {
  margin-bottom: 1rem;
}

.button-group {
  display: flex;
  gap: 0.5rem;
  margin-top: 1rem;
}

.error-text {
  color: #e0245e;
  margin-top: 0.5rem;
}

.subscribers-list {
  list-style: none;
  padding: 0;
}

.subscriber-item {
  display: flex;
  align-items: center;
  padding: 0.75rem;
  border-bottom: 1px solid #eee;
}

.admin-actions {
  margin-left: auto;
}
</style>
