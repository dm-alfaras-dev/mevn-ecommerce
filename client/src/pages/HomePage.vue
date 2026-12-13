<script setup>
// Vue hooks, API client, and reusable product card component
import { ref, onMounted } from "vue";
import api from "../api.js";
import ProductComponent from "../components/ProductComponent.vue";

const featuredProducts = ref([]); // Holds up to 4 featured items
const isLoading = ref(true); // True while fetching products from the server

// Load active products when the home page finishes mounting
onMounted(async () => {
  try {
    const { data } = await api.get("/products/active");
    // Take only the first 4 products for the featured section
    featuredProducts.value = (data.active || []).slice(0, 4);
  } catch (e) {
    featuredProducts.value = []; // Fall back to empty list on error
  } finally {
    isLoading.value = false; // Hide loading spinner
  }
});
</script>

<template>
  <div class="home-page">
    <!-- 1. Hero banner with main headline and link to products -->
    <section class="home-hero-section text-center py-5 position-relative overflow-hidden">
      <div class="home-hero-glow position-absolute top-0 start-50 translate-middle-x"></div>
      <div class="container py-5 position-relative z-1">
        <div class="row justify-content-center">
          <div class="col-lg-8 col-xl-7">
            <span
              class="badge rounded-pill home-text-brand home-bg-brand-soft px-3 py-2 mb-3 fw-semibold text-uppercase home-tracking-wider"
            >
              <i class="bi bi-sparkles me-1"></i> Welcome to Shomizon
            </span>
            <h1 class="display-4 fw-bold home-hero-title mb-3">
              Everyday Essentials, <span class="home-text-brand">Delivered Effortlessly</span>
            </h1>
            <p class="fs-5 home-hero-subtitle mb-4">
              Explore thousands of curated items with lightning-fast shipping, 100% encrypted checkouts, and dedicated
              customer care.
            </p>
            <!-- Main call-to-action button that goes to the Product page -->
            <div class="d-flex flex-column flex-sm-row justify-content-center gap-3">
              <router-link
                :to="{ name: 'Product' }"
                class="btn home-btn-brand btn-lg rounded-pill px-5 py-3 fw-semibold shadow-sm"
              >
                Shop Collection <i class="bi bi-arrow-right ms-2"></i>
              </router-link>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 2. Three main store benefits (shipping, security, support) -->
    <section class="py-5 home-bg-surface-alt border-top border-bottom">
      <div class="container py-3">
        <div class="row g-4">
          <!-- Benefit 1: Shipping -->
          <div class="col-md-4">
            <div class="home-feature-card p-4 rounded-4 text-center h-100 border shadow-sm">
              <div class="home-icon-badge rounded-circle mx-auto mb-3 d-flex align-items-center justify-content-center">
                <i class="bi bi-truck fs-4 home-text-brand"></i>
              </div>
              <h5 class="fw-bold home-text-main mb-2">Fast Nationwide Shipping</h5>
              <p class="text-muted small mb-0">
                Reliable delivery straight to your doorstep with real-time order tracking.
              </p>
            </div>
          </div>
          <!-- Benefit 2: Security -->
          <div class="col-md-4">
            <div class="home-feature-card p-4 rounded-4 text-center h-100 border shadow-sm">
              <div class="home-icon-badge rounded-circle mx-auto mb-3 d-flex align-items-center justify-content-center">
                <i class="bi bi-shield-check fs-4 home-text-brand"></i>
              </div>
              <h5 class="fw-bold home-text-main mb-2">100% Secure Checkout</h5>
              <p class="text-muted small mb-0">Protected payment processing ensuring your personal data stays safe.</p>
            </div>
          </div>
          <!-- Benefit 3: Support -->
          <div class="col-md-4">
            <div class="home-feature-card p-4 rounded-4 text-center h-100 border shadow-sm">
              <div class="home-icon-badge rounded-circle mx-auto mb-3 d-flex align-items-center justify-content-center">
                <i class="bi bi-headset fs-4 home-text-brand"></i>
              </div>
              <h5 class="fw-bold home-text-main mb-2">24/7 Dedicated Support</h5>
              <p class="text-muted small mb-0">
                Our customer team is always here to help you with questions or returns.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 3. Featured products preview section -->
    <section class="py-5">
      <div class="container py-4">
        <!-- Section heading and "View All Products" link -->
        <div class="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center mb-4 gap-2">
          <div>
            <h2 class="fw-bold home-section-title mb-1">Featured Catalog</h2>
            <p class="text-muted small mb-0">Handpicked items recommended just for you</p>
          </div>
          <router-link :to="{ name: 'Product' }" class="btn home-btn-outline-brand rounded-pill px-4 py-2 fw-medium">
            View All Products <i class="bi bi-arrow-right ms-1"></i>
          </router-link>
        </div>

        <!-- Show spinner while products are loading -->
        <div v-if="isLoading" class="text-center py-5">
          <div class="spinner-border home-text-brand" role="status">
            <span class="visually-hidden">Loading products...</span>
          </div>
        </div>

        <!-- Show message if no featured products were found -->
        <div v-else-if="featuredProducts.length === 0" class="text-center py-5">
          <div class="home-empty-icon rounded-circle mx-auto mb-3 d-flex align-items-center justify-content-center">
            <i class="bi bi-box-seam fs-2 text-muted"></i>
          </div>
          <h5 class="fw-bold home-text-main mb-1">No product yet</h5>
          <p class="text-muted small mb-0">Check back soon for featured items.</p>
        </div>

        <!-- Render a card for each featured product -->
        <div v-else class="row g-4">
          <ProductComponent v-for="product in featuredProducts" :key="product._id" :productData="product" />
        </div>
      </div>
    </section>

    <!-- 4. Bottom promo banner encouraging users to browse the catalog -->
    <section class="py-5 home-bg-surface border-top">
      <div class="container py-2">
        <div
          class="home-promo-banner rounded-4 p-4 p-md-5 text-center text-white position-relative overflow-hidden shadow-sm"
        >
          <div class="position-relative z-1 mx-auto home-max-w-500">
            <span
              class="badge bg-white home-text-brand rounded-pill px-3 py-2 mb-3 fw-semibold text-uppercase home-tracking-wider"
            >
              Special Offer
            </span>
            <h3 class="fw-bold display-6 mb-3">Ready to Upgrade Your Shopping?</h3>
            <p class="opacity-90 mb-4 fs-5">Browse our full catalog today to discover active items and new arrivals.</p>
            <router-link
              :to="{ name: 'Product' }"
              class="btn btn-light home-text-brand px-5 py-3 rounded-pill fw-semibold shadow-sm fs-5"
            >
              Explore Catalog Now
            </router-link>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>