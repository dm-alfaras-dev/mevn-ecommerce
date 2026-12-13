<script setup>
// Global user store and product view components for admins vs. regular users
import { useGlobalStore } from "../stores/global";
import AdminViewProduct from "../components/AdminViewProduct.vue";
import UserViewProduct from "../components/UserViewProduct.vue";

const { user } = useGlobalStore(); // Get current user state and role
</script>

<template>
  <!-- Show admin product management view if the user is an admin -->
  <AdminViewProduct v-if="user.isAdmin" />

  <!-- Otherwise, show regular customer product catalog view -->
  <UserViewProduct v-else />
</template>