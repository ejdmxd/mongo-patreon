<template>
  <div>
    <h2>Join Community</h2>
    <div v-if="hasAccess">
      <p>You already have access to this community.</p>
    </div>
    <div v-else>
      <label for="months">Select Duration (Months):</label>
      <input type="number" id="months" v-model="months" min="1" />

      <button @click="simulatePayment" :disabled="isLoading">Simulate Payment</button>

      <div v-if="isLoading">Processing payment...</div>
      <div v-if="errorMessage" class="error">{{ errorMessage }}</div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { useAuth } from "@/composables/useAuth";
import axios from "axios";

const auth = useAuth();
const months = ref(1); // Default duration is 1 month
const isLoading = ref(false);
const hasAccess = ref(false);
const errorMessage = ref("");

const checkAccess = async () => {
  try {
    const response = await auth.authorizedRequest(`/check-access`, {
      method: "POST",
      data: { userId: auth.state.user.id, communityId },
    });
    hasAccess.value = response.data.hasAccess;
  } catch (error) {
    console.error("Error checking access:", error);
  }
};

const simulatePayment = async () => {
  isLoading.value = true;
  errorMessage.value = "";

  setTimeout(async () => {
    try {
      await auth.authorizedRequest(`/subscriptions`, {
        method: "POST",
        data: {
          userId: auth.state.user.id,
          communityId,
          startedAt: new Date().toISOString(),
          expiresAt: new Date(new Date().setMonth(new Date().getMonth() + months.value)).toISOString(),
        },
      });
      alert("Subscription created successfully!");
      checkAccess(); // Re-check access after successful subscription
    } catch (error) {
      errorMessage.value = "Failed to create subscription.";
      console.error(error);
    } finally {
      isLoading.value = false;
    }
  }, 3000); // Simulate payment delay
};
</script>

<style scoped>
.error {
  color: red;
}
</style>
