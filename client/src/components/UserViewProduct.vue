<script setup>
// Vue hooks, toast notifications, API client, and reusable product card component
import { ref, onBeforeMount } from "vue";
import { Notyf } from "notyf";
import api from "../api.js";
import ProductComponent from "./ProductComponent.vue";

const notyf = new Notyf(); // Shows error popup alerts
const products = ref([]); // Stores active products available for customers
const isLoading = ref(true); // True while fetching products from the backend

// Load active products before the component renders
onBeforeMount(async () => {
  try {
    const { data } = await api.get("/products/active");
    products.value = data.active || []; // Default to empty array if none returned
  } catch (e) {
    notyf.error("Something went wrong");
  } finally {
    isLoading.value = false; // Hide loading spinner
  }
});
</script>

<template>
  <!-- Main customer product catalog wrapper -->
  <div class="user-view-product-wrapper">
    <div class="container py-5">
      <!-- Catalog badge, title, and subtitle -->
      <div class="text-center mb-5">
        <span
          class="badge rounded-pill user-view-product-text-brand user-view-product-bg-brand-soft px-3 py-2 mb-2 fw-semibold text-uppercase user-view-product-tracking-wider"
        >
          Catalog
        </span>
        <h1 class="fw-bold display-5 user-view-product-header-title mb-2">Explore Our Products</h1>
        <p class="fs-5 user-view-product-header-subtitle mx-auto user-view-product-header-subtitle-width">
          Discover our handpicked selection of top-quality items crafted for your everyday lifestyle.
        </p>
      </div>

      <!-- Loading spinner while products are being fetched -->
      <div v-if="isLoading" class="row justify-content-center py-5">
        <div class="col-auto text-center">
          <div class="spinner-border user-view-product-text-brand mb-3 user-view-product-spinner" role="status">
            <span class="visually-hidden">Loading products...</span>
          </div>
          <p class="text-muted fw-medium mb-0">Loading available products...</p>
        </div>
      </div>

      <!-- Empty state when there are no active products -->
      <div v-else-if="products.length === 0" class="row justify-content-center py-5">
        <div class="col-md-6 text-center">
          <div
            class="user-view-product-empty-icon-box rounded-circle mx-auto mb-3 d-flex align-items-center justify-content-center"
          >
            <i class="bi bi-box-seam fs-1 text-muted"></i>
          </div>
          <h4 class="fw-bold user-view-product-text-main mb-2">No Products Available</h4>
          <p class="text-muted mb-0">We couldn't find any active items in our store right now. Check back soon!</p>
        </div>
      </div>

      <!-- Grid of product cards for each active item -->
      <div v-else class="row g-4">
        <ProductComponent v-for="product in products" :productData="product" :key="product._id" />
      </div>
    </div>
  </div>
</template>