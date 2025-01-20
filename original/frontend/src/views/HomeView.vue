<script setup lang="ts">
import TheWelcome from '../components/TheWelcome.vue'
import {onMounted, ref} from "vue";
import config from "@/config";
import type {Community} from "@/model/Community.ts";


const communities = ref<Array<Community>>([])

async function fetchData() {
const response = await fetch(config.backendUrl + "/communities")
  communities.value = await response.json()
}

onMounted(() => {
fetchData()
})
</script>


<template>
  <main>
    <h1>Communities</h1>
    <div v-for="community in communities" :key="community.name">
      <h3>{{ community.name }}</h3>
      <p>{{ community.description}}, {{ community.admins }}</p>
    </div>
  </main>
</template>
