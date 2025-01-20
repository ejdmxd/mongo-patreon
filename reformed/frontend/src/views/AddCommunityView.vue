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
    <h1>Create a New Community</h1>
    <form @submit.prevent="handleSubmit">
      <div class="form-group">
        <label for="name">Community Name:</label>
        <input
            v-model="form.name"
            id="name"
            type="text"
            required
            minlength="3"
            maxlength="50"
        />
      </div>

      <div class="form-group">
        <label for="description">Description:</label>
        <textarea
            v-model="form.description"
            id="description"
            maxlength="255"
        ></textarea>
      </div>

      <div class="form-group">
        <label for="price">Price:</label>
        <input v-model.number="form.price" id="price" type="number" min="0" />
      </div>

      <button type="submit" class="submit-button">Create Community</button>
    </form>

    <!-- Success and Error Messages -->
    <p v-if="successMessage" class="success-message">{{ successMessage }}</p>
    <p v-if="errorMessage" class="error-message">{{ errorMessage }}</p>
  </div>
</template>
