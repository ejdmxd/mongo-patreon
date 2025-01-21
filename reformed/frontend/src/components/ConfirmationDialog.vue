<template>
  <div v-if="visible" class="dialog-overlay" @click.self="close">
    <div class="dialog-content">
      <p>{{ message }}</p>
      <button @click="confirm">Confirm</button>
      <button @click="close">Cancel</button>
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  visible: Boolean,
  message: String,
});

const emit = defineEmits(["confirm", "close"]);

const confirm = () => emit("confirm");
const close = () => emit("close");
</script>

<style scoped>
.dialog-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
}

.dialog-content {
  background: white;
  padding: 20px;
  border-radius: 10px;
}
</style>
