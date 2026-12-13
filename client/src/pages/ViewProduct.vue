<script setup>
// Vue hooks, router helpers, API client, global user store, and toast notifications
import { onBeforeMount, reactive, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import api from "../api";
import { useGlobalStore } from "../stores/global";
import { Notyf } from "notyf";

const notyf = new Notyf(); // Shows success or error popup alerts
const { user } = useGlobalStore(); // Logged-in user info and token
const router = useRouter(); // Used to redirect pages
const route = useRoute(); // Used to read the product ID from the URL
const product = reactive({ data: null }); // Stores fetched product details
const quantity = ref(1); // Selected quantity to add to cart

// Increase quantity by 1
function increase() {
  quantity.value++;
}

// Decrease quantity by 1 (minimum is 1)
function decrease() {
  if (quantity.value > 1) {
    quantity.value--;
  }
}

// Add the selected product and quantity to the cart
async function handleSubmit() {
  // Send guests to login if they are not signed in
  if (!user.token) {
    router.push({ path: "/login" });
    return;
  }

  try {
    // Send product ID, quantity, and subtotal to the backend cart endpoint
    let response = await api.post(`/cart/add-to-cart`, {
      productId: route.params.id,
      quantity: quantity.value,
      subtotal: product.data.price * quantity.value,
    });

    // Notify user and go back to products page on success
    if (response.status === 200 || response.status === 201) {
      notyf.success("Added to cart successfully!");
      router.push({ path: "/products" });
    } else {
      notyf.error("Failed to add item to cart.");
    }
  } catch (e) {
    notyf.error(e.response?.data?.message || "Error adding product to cart.");
  }
}

// Block admins and load product details before rendering
onBeforeMount(async () => {
  if (user.isAdmin) {
    notyf.error("Only normal users can access this page.");
    router.push({ name: "Product" });
    return;
  }

  try {
    // Fetch product info using the ID from the route URL
    let { data } = await api.get(`/products/${route.params.id}`);
    product.data = data;
  } catch (error) {
    notyf.error("Failed to load product details.");
    router.push({ name: "Product" });
  }
});
</script>

<template>
  <!-- Main page container -->
  <div class="view-product-wrapper d-flex align-items-start justify-content-center pt-5">
    <div class="container py-4">
      <!-- Back button to return to the product catalog -->
      <div class="mb-4">
        <router-link
          :to="{ name: 'Product' }"
          class="btn btn-outline-secondary btn-sm rounded-pill px-3 fw-medium text-decoration-none"
        >
          <i class="bi bi-arrow-left me-1"></i> Back to Catalog
        </router-link>
      </div>

      <div class="row g-4 align-items-stretch">
        <!-- Left column: Product image and stock badge -->
        <div class="col-lg-6">
          <div
            class="view-product-card rounded-4 p-4 h-100 shadow-sm d-flex align-items-center justify-content-center position-relative overflow-hidden"
          >
            <span class="badge position-absolute top-0 start-0 m-4 px-3 py-2 rounded-pill view-product-stock-badge">
              <i class="bi bi-check-circle-fill me-1"></i> In Stock
            </span>
            <!-- Placeholder image using the product name as fallback text -->
            <img
              class="img-fluid rounded-3 w-100 view-product-img"
              :src="`https://placehold.co/600x600/f1f5f9/4f46e5?font=raleway&text=${encodeURIComponent(product?.data?.name || 'Product')}`"
              :alt="product?.data?.name"
            />
          </div>
        </div>

        <!-- Right column: Product info, quantity controls, and Add to Cart button -->
        <div class="col-lg-6">
          <div
            class="view-product-card rounded-4 p-4 p-md-5 h-100 shadow-sm d-flex flex-column justify-content-between"
          >
            <div>
              <!-- Product title -->
              <h1 class="fw-bold fs-2 view-product-title mb-2">
                {{ product?.data?.name || "Loading product..." }}
              </h1>

              <!-- Formatted product price -->
              <div class="d-flex align-items-baseline mb-4">
                <span class="fs-3 fw-bold view-product-price">
                  ₱{{ Number(product?.data?.price || 0).toLocaleString("en-US", { minimumFractionDigits: 2 }) }}
                </span>
                <span class="text-muted small ms-2">(VAT Included)</span>
              </div>

              <!-- Product description -->
              <div class="mb-4">
                <h6 class="fw-semibold text-uppercase text-muted view-product-tracking-wider small mb-2">
                  About this item
                </h6>
                <p class="view-product-desc mb-0">
                  {{ product?.data?.description || "Fetching item specifications..." }}
                </p>
              </div>

              <hr class="my-4 view-product-divider" />
            </div>

            <!-- Quantity stepper and Add to Cart form (.prevent stops page reload) -->
            <form @submit.prevent="handleSubmit" class="view-product-form">
              <label class="fw-semibold text-uppercase text-muted view-product-tracking-wider small mb-2 d-block">
                Quantity
              </label>

              <div class="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3 mb-4">
                <!-- Minus, number input, and plus buttons -->
                <div class="view-product-quantity-controls d-flex align-items-center rounded-pill border p-1">
                  <button
                    type="button"
                    class="btn view-product-btn-stepper rounded-circle shadow-none"
                    @click="decrease"
                    :disabled="quantity <= 1"
                    aria-label="Decrease quantity"
                  >
                    <i class="bi bi-dash-lg"></i>
                  </button>

                  <input
                    type="number"
                    class="form-control view-product-stepper-input text-center border-0 shadow-none fw-bold"
                    v-model.number="quantity"
                    min="1"
                  />

                  <button
                    type="button"
                    class="btn view-product-btn-stepper rounded-circle shadow-none"
                    @click="increase"
                    aria-label="Increase quantity"
                  >
                    <i class="bi bi-plus-lg"></i>
                  </button>
                </div>

                <!-- Live subtotal preview (price * quantity) -->
                <div class="text-end">
                  <span class="text-muted small d-block">Subtotal Amount</span>
                  <span class="fs-5 fw-bold view-product-text-main"
                    >₱{{
                      Number((product?.data?.price || 0) * (quantity || 1)).toLocaleString("en-US", {
                        minimumFractionDigits: 2,
                      })
                    }}</span
                  >
                </div>
              </div>

              <!-- Submit button changes label based on login state -->
              <div class="d-grid">
                <button type="submit" class="btn view-product-btn-brand py-3 rounded-pill fw-semibold shadow-sm">
                  <template v-if="user?.token"> <i class="bi bi-cart-plus me-2"></i> Add to Cart </template>
                  <template v-else> <i class="bi bi-box-arrow-in-right me-2"></i> Login to Continue </template>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>