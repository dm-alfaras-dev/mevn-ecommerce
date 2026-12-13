<script setup>
// Shared layout components, global Pinia store, and Vue lifecycle hook
import Navbar from "./components/NavbarComponent.vue";
import Footer from "./components/FooterComponent.vue";

import { useGlobalStore } from "./stores/global";
import { onBeforeMount } from "vue";

const { getUserDetails } = useGlobalStore(); // Action to load user info from a saved token

// Restore the user's session before the root app renders if a token exists in localStorage
onBeforeMount(() => getUserDetails(localStorage.getItem("token")));
</script>

<template>
  <Navbar />

  <div class="container">
    <router-view />
  </div>

  <Footer />
</template>