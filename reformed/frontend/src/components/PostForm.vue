<template>
  <div class="post-form-container">
    <form @submit.prevent="handleSubmit" class="post-form">
      <div class="form-group">
        <label for="postText">Create Post</label>
        <textarea
            id="postText"
            v-model="postText"
            placeholder="What's on your mind?"
            class="input-rounded"
        ></textarea>
      </div>

      <div class="form-group">
        <label for="fileInput" class="file-input-label">
          <span class="icon">📷</span>
          Add Photo
        </label>
        <input
            id="fileInput"
            type="file"
            @change="handleFileChange"
            accept="image/*"
            :disabled="isUploading"
            class="file-input"
        />
      </div>

      <div v-if="isUploading" class="status-message">
        <div class="loader"></div>
        Uploading image...
      </div>

      <div v-if="uploadError" class="error-message">
        <span class="icon">!</span>
        {{ uploadError }}
      </div>

      <button
          type="submit"
          class="btn btn-primary"
          :disabled="isUploading || !postText.trim()"
      >
        Post
      </button>
    </form>
  </div>
</template>

<style scoped>
.post-form-container {
  background: white;
  border-radius: 16px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  padding: 1.5rem;
  margin-bottom: 2rem;
}

.post-form {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.input-rounded {
  width: 100%;
  min-height: 100px;
  padding: 1rem;
  border: 1px solid #cfd9de;
  border-radius: 16px;
  font-size: 1rem;
  resize: vertical;
}

.file-input-label {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.5rem;
  background: #e8f5fd;
  color: #1da1f2;
  border-radius: 20px;
  cursor: pointer;
  font-weight: 600;
  transition: all 0.2s;
}

.file-input-label:hover {
  background: #d8eefb;
}

.file-input {
  display: none;
}

.status-message {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: #536471;
}

.error-message {
  padding: 1rem;
  background: #fef2f2;
  color: #dc2626;
  border-radius: 12px;
  display: flex;
  align-items: center;
}

.loader {
  width: 20px;
  height: 20px;
  border: 2px solid #eee;
  border-top-color: #1da1f2;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

.btn {
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 20px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-primary {
  background: #1da1f2;
  color: white;
}

.btn-primary:disabled {
  background: #a5d0f5;
  cursor: not-allowed;
}

.btn-primary:not(:disabled):hover {
  background: #1991da;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}
</style>


<script>
import {inject, ref} from "vue";
import { getStorage, ref as storageRef, uploadBytes, getDownloadURL } from "firebase/storage";
import {useAuth} from "@/composables/useAuth.ts";
import {storage} from "@/firebase/firebase.ts";
import config from "@/config";
import {useRoute} from "vue-router";
import {useStatusService} from "@/composables/useStatusService.ts";
import {socketStore} from "@/composables/socketStore.ts";


export default {
  props: {
    communityId: {
      type: String,
      required: true,
    },
  },
  setup(props) {
    const statusService = useStatusService()
    const route = useRoute();
    const auth = useAuth()
    const postText = ref("");
    const uploadedImageUrl = ref("");
    const isUploading = ref(false);
    const uploadError = ref(null);

    const handleFileChange = async (event) => {
      const file = event.target.files[0];
      if (!file) {
        uploadError.value = "Nebyl vybrán žádný soubor.";
        return;
      }

      isUploading.value = true;
      uploadError.value = null;

      try {
        const storageReference = storageRef(storage, `uploads/${file.name}`);
        const snapshot = await uploadBytes(storageReference, file);
        uploadedImageUrl.value = await getDownloadURL(snapshot.ref);
        isUploading.value = false;
      } catch (error) {
        uploadError.value = "Chyba při nahrávání obrázku.";
        isUploading.value = false;
      }
    };

    const handleSubmit = async () => {
      try {

        const response = await auth.authorizedRequest(config.backendUrl +
            `/communities/${route.params.id}/posts`,
            {
              method: "POST",
              data: {
                text: postText.value,
                mediaUrl: uploadedImageUrl.value || null,
              }
            }
        );

        socketStore.getService().sendCommunityPost(route.params.id ?? "nevim", {
          author: auth.getEmail(),
          message: postText.value
        });

        console.log("Příspěvek byl přidán:", response.data);
        postText.value = "";
        uploadedImageUrl.value = "";
      } catch (error) {
        console.error("Chyba při odesílání příspěvku:", error);
      }
    };

    return {
      postText,
      uploadedImageUrl,
      isUploading,
      uploadError,
      handleFileChange,
      handleSubmit,
    };
  },
};
</script>


