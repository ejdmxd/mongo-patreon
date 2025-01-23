<script setup lang="ts">
import { ref } from "vue";
import { useAuth } from "@/composables/useAuth";
import { createCommunity } from "@/services/communityService";

const auth = useAuth();
const form = ref({
  name: "",
  description: "",
  admins: [],
  price: 0,
});

const successMessage = ref("");
const errorMessage = ref("");

const handleSubmit = async () => {
  try {
    // Ensure the user is authenticated
    if (!auth.state.authenticated) {
      errorMessage.value = "You must be logged in to create a community.";
      return;
    }

    // Include user's email in the request payload
    const communityData = {
      ...form.value,
      email: auth.getEmail(), // Add email to payload
    };

    // Call backend service to create a community
    await createCommunity(communityData);
    successMessage.value = "Community created successfully!";
    errorMessage.value = "";
    form.value = { name: "", description: "", admins: [], price: 0 }; // Reset form
  } catch (error) {
    console.error("Error creating community:", error);
    errorMessage.value = "Failed to create community. Please try again.";
    successMessage.value = "";
  }
};
</script>



<template>
  <div class="add-community-container">
    <div class="card">
      <div class="header-card">
        <h1>Create a New Community</h1>
      </div>

      <form @submit.prevent="handleSubmit" class="community-form">
        <div class="form-group">
          <label for="name">Community Name</label>
          <input
              v-model="form.name"
              id="name"
              type="text"
              required
              minlength="3"
              maxlength="50"
              class="input-rounded"
              placeholder="Enter community name"
          />
        </div>

        <div class="form-group">
          <label for="description">Description</label>
          <textarea
              v-model="form.description"
              id="description"
              maxlength="255"
              class="input-rounded"
              placeholder="Describe your community"
              rows="4"
          ></textarea>
        </div>

        <div class="form-group">
          <label for="price">Price (USD)</label>
          <input
              v-model.number="form.price"
              id="price"
              type="number"
              min="0"
              class="input-rounded"
              placeholder="0.00"
          />
        </div>

        <button type="submit" class="btn btn-primary">Create Community</button>
      </form>

      <div class="message-container">
        <div v-if="successMessage" class="success-message">
          <span class="icon">✓</span>
          {{ successMessage }}
        </div>
        <div v-if="errorMessage" class="error-message">
          <span class="icon">!</span>
          {{ errorMessage }}
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.add-community-container {
  max-width: 600px;
  margin: 2rem auto;
  padding: 0 1rem;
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
  padding: 2rem;
  text-align: center;
}

.header-card h1 {
  margin: 0;
  font-size: 1.8rem;
  font-weight: 700;
}

.community-form {
  padding: 2rem;
}

.form-group {
  margin-bottom: 1.5rem;
}

.form-group label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 500;
  color: #1f2937;
}

.input-rounded {
  width: 100%;
  padding: 0.75rem 1rem;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  font-size: 1rem;
  transition: all 0.2s;
  background: #f9fafb;
}

.input-rounded:focus {
  outline: none;
  border-color: #1da1f2;
  box-shadow: 0 0 0 3px rgba(29, 161, 242, 0.1);
  background: white;
}

textarea.input-rounded {
  resize: vertical;
  min-height: 100px;
}

.btn {
  width: 100%;
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 12px;
  font-size: 1rem;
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

.message-container {
  padding: 0 2rem 2rem;
}

.success-message,
.error-message {
  padding: 1rem;
  border-radius: 12px;
  display: flex;
  align-items: center;
  margin-top: 1rem;
}

.success-message {
  background: #ecfdf5;
  color: #059669;
}

.error-message {
  background: #fef2f2;
  color: #dc2626;
}

.icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  margin-right: 0.75rem;
  font-weight: bold;
}

.success-message .icon {
  background: #059669;
  color: white;
}

.error-message .icon {
  background: #dc2626;
  color: white;
}

@media (max-width: 640px) {
  .add-community-container {
    margin: 1rem auto;
  }

  .community-form {
    padding: 1.5rem;
  }

  .header-card {
    padding: 1.5rem;
  }

  .header-card h1 {
    font-size: 1.5rem;
  }
}
</style>