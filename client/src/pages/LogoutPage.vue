<script setup>
// Vue lifecycle hook, global user store, and router
import { onBeforeMount } from "vue";
import { useGlobalStore } from "../stores/global";
import { useRouter } from "vue-router";

const { getUserDetails } = useGlobalStore(); // Helper to reset global user state
const router = useRouter(); // Used to redirect to the login page

// Log the user out automatically before anything renders
onBeforeMount(() => {
  localStorage.clear(); // Remove saved auth token and local data

  getUserDetails(null); // Clear user details in the global store

  router.push({ path: "/login" }); // Redirect to the login page
});
</script>

<!-- Empty template since this page immediately logs out and redirects -->
<template></template>