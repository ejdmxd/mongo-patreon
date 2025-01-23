<template>
  <div>
    <form @submit.prevent="handleSubmit">
      <label for="fileInput">Vyberte obrázek:</label>
      <input
          id="fileInput"
          type="file"
          @change="handleFileChange"
          accept="image/*"
          :disabled="isUploading"
      />
      <div v-if="isUploading">Nahrávání obrázku...</div>
      <div v-if="uploadError" class="error">{{ uploadError }}</div>

      <label for="postText">Text příspěvku:</label>
      <textarea
          id="postText"
          v-model="postText"
          placeholder="Zadejte text příspěvku"
      ></textarea>

      <button type="submit" :disabled="isUploading || !postText.trim()">
        Přidat příspěvek
      </button>
    </form>
  </div>
</template>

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

<style scoped>
.error {
  color: red;
}
</style>
