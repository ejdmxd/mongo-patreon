<script setup lang="ts">
import { ref } from "vue";
import { useAuth } from "@/composables/useAuth";
import { storage } from "@/firebase/firebase";
import { ref as storageRef, uploadBytes, getDownloadURL } from "firebase/storage";
import config from "@/config";
import {useRoute} from "vue-router";

const route = useRoute();
const auth = useAuth();
const text = ref("");
const imageFile = ref<File | null>(null);
const uploading = ref(false);

const handleImageUpload = async () => {
  if (!imageFile.value) return null;

  const fileRef = storageRef(storage, `posts/${Date.now()}_${imageFile.value.name}`);
  await uploadBytes(fileRef, imageFile.value);
  return await getDownloadURL(fileRef); // Get public URL of uploaded image
};

const submitPost = async () => {
  if (!text.value.trim()) {
    alert("Post text is required!");
    return;
  }

  try {
    uploading.value = true;

    // Upload image to Firebase (if provided)
    const mediaUrl = imageFile.value ? await handleImageUpload() : null;

    // Send post data to backend
    await auth.authorizedRequest(config.backendUrl + `/communities/${route.params.id}/posts`, {
      method: "POST",
      data: {
        text: text.value,
        mediaUrl,
      },
    });

    alert("Post added successfully!");
    text.value = "";
    imageFile.value = null;
  } catch (error) {
    console.error("Error adding post:", error);
    alert("Failed to add post.");
  } finally {
    uploading.value = false;
  }
};
</script>

<template>
  <div class="add-post-form">
    <h2>Add a Post</h2>

    <textarea v-model="text" placeholder="Write your post..." rows="4"></textarea>

    <input type="file" @change="e => imageFile.value = e.target.files[0]" />

    <button :disabled="uploading" @click="submitPost">
      {{ uploading ? "Uploading..." : "Submit Post" }}
    </button>
  </div>
</template>

<style scoped>
.add-post-form {
  margin-top: 20px;
}

textarea {
  width: 100%;
  margin-bottom: 10px;
}

button {
  margin-top: 10px;
}
</style>
