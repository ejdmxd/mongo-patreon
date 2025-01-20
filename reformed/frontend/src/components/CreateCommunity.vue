<template>
  <form @submit.prevent="handleSubmit">
    <label for="name">Community Name:</label>
    <input v-model="form.name" id="name" required minlength="3" maxlength="50" />

    <label for="description">Description:</label>
    <textarea v-model="form.description" id="description" maxlength="255"></textarea>

    <label for="price">Price:</label>
    <input type="number" v-model.number="form.price" id="price" min="0" />

    <button type="submit">Create Community</button>
  </form>
</template>

<script>
import { ref } from 'vue';
import {createCommunity} from "@/services/communityService.ts"; // Import service function

export default {
  setup() {
    const form = ref({
      name: '',
      description: '',
      price: 0,
    });

    const handleSubmit = async () => {
      try {
        await createCommunity(form.value);
        alert('Community created successfully!');
      } catch (error) {
        alert('Failed to create community.');
      }
    };

    return { form, handleSubmit };
  },
};
</script>
