<script setup>
// Receive the product object passed in from a parent component
defineProps({
  productData: {
    type: Object,
    required: true,
  },
});
</script>

<template>
  <!-- Responsive Bootstrap grid column (1 card on mobile, 2 on small, 4 on large screens) -->
  <div class="col-12 col-sm-6 col-lg-3 mt-4">
    <article class="card h-100 productcard-card rounded-4 overflow-hidden">
      <!-- Top Image Section with Stock Badge -->
      <div class="productcard-img-wrapper position-relative overflow-hidden">
        <!-- Dynamic placeholder image displaying the encoded product name -->
        <img
          class="card-img-top productcard-img"
          :src="`https://placehold.co/600x600/f1f5f9/4f46e5?font=raleway&text=${encodeURIComponent(productData.name)}`"
          :alt="productData.name"
        />
        <span class="badge position-absolute top-0 start-0 m-3 px-3 py-1.5 rounded-pill productcard-stock-badge">
          <i class="bi bi-check-circle-fill me-1"></i>In Stock
        </span>
      </div>

      <!-- Product Title, Description, and Footer -->
      <div class="card-body d-flex flex-column p-4">
        <!-- Product name (full text shown on hover via :title) -->
        <h5 class="card-title fw-bold mb-2 productcard-name" :title="productData.name">
          {{ productData.name }}
        </h5>

        <!-- Product description (full text shown on hover via :title) -->
        <p class="card-text mb-4 productcard-desc" :title="productData.description">
          {{ productData.description }}
        </p>

        <!-- Bottom Price & Details Button (pushed to bottom using mt-auto) -->
        <div class="mt-auto pt-3 productcard-footer d-flex align-items-center justify-content-between gap-2">
          <!-- Formatted price in Pesos with 2 decimals -->
          <div class="d-flex flex-column">
            <span class="text-uppercase productcard-price-label">Price</span>
            <span class="fs-5 fw-bold productcard-price">
              ₱{{ Number(productData.price).toLocaleString("en-US", { minimumFractionDigits: 2 }) }}
            </span>
          </div>

          <!-- Link to the individual product details page -->
          <router-link
            :to="`/products/${productData._id}`"
            class="btn productcard-btn-brand px-3 py-2 rounded-3 fw-semibold d-inline-flex align-items-center gap-1.5"
          >
            <span>Details</span>
            <i class="bi bi-arrow-right productcard-action-icon"></i>
          </router-link>
        </div>
      </div>
    </article>
  </div>
</template>