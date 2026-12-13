<script setup>
// Vue reactivity helper, global user store, and router
import { reactive } from "vue";
import { useGlobalStore } from "../stores/global.js";
import { useRouter } from "vue-router";

// Child components for customer vs. admin order views
import UserViewOrder from "../components/UserViewOrder.vue";
import AdminViewOrder from "../components/AdminViewOrder.vue";

const { user } = useGlobalStore(); // Logged-in user info (token and role)
const orders = reactive({ data: [] }); // Reactive list to hold order data
const router = useRouter(); // Used to redirect pages

// Send unauthenticated users back to the login page right away
if (!user.token) {
  router.push({ path: "/login" });
}
</script>

<template>
  <div class="row">
    <!-- Show loading spinner while user role (isAdmin) is still being checked -->
    <div v-if="user.isAdmin === null" class="col-12 text-center py-5">
      <div class="spinner-border" role="status"></div>
      <p class="text-muted mt-2 mb-0">Loading orders...</p>
    </div>

    <!-- Show admin order management view if user is an admin -->
    <AdminViewOrder v-else-if="user.isAdmin" :coursesData="orders.data" />

    <!-- Otherwise, show regular customer order history view -->
    <UserViewOrder v-else />
  </div>
</template>