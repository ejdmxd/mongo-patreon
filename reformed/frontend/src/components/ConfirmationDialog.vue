<template>
  <div v-if="visible" class="dialog-overlay" @click.self="close">
    <div class="dialog-card">
      <div class="dialog-content">
        <p>{{ message }}</p>
        <div class="button-group">
          <button @click="confirm" class="btn btn-danger">Confirm</button>
          <button @click="close" class="btn btn-secondary">Cancel</button>
        </div>
      </div>
    </div>
  </div>
</template>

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
  z-index: 1000;
}

.dialog-card {
  background: white;
  border-radius: 16px;
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.2);
  width: 90%;
  max-width: 400px;
}

.dialog-content {
  padding: 2rem;
}

.dialog-content p {
  margin: 0 0 1.5rem 0;
  font-size: 1.1rem;
  color: #0f1419;
}

.button-group {
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
}

.btn {
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 20px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-danger {
  background: #e0245e;
  color: white;
}

.btn-secondary {
  background: #eee;
  color: #536471;
}

.btn:hover {
  transform: translateY(-1px);
}
</style>


<script setup>
const props = defineProps({
  visible: Boolean,
  message: String,
});

const emit = defineEmits(["confirm", "close"]);

const confirm = () => emit("confirm");
const close = () => emit("close");
</script>

