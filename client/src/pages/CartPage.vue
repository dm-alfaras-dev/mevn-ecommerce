<script setup>
// Vue composition API helpers, router, toast notifications, API client, and global store
import { ref, onBeforeMount, computed, watch } from "vue";
import { useRouter } from "vue-router";
import { Notyf } from "notyf";
import api from "../api";
import { useGlobalStore } from "../stores/global";

const router = useRouter(); // Used to redirect pages
const notyf = new Notyf(); // Used to show success/error popups
const { user } = useGlobalStore(); // Logged-in user info

let cartItems = ref([]); // Stores items currently in the cart
const isLoading = ref(true); // True while initial cart data is loading
const isSyncing = ref(false); // True while quantity changes are saving to the server

// Redirect to login if the user has no token
watch(
  user,
  () => {
    if (!user.token) {
      router.push({ path: "/login" });
      return;
    }
  },
  { immediate: true }, // Run right away when the component loads
);

// Fetch cart items and their product details before the page renders
onBeforeMount(async () => {
  try {
    let response = await api.get(`/cart/get-cart`);
    cartItems.value = response.data.cartItems || [];

    // Attach each product's name and price to its cart item
    for (const [index, item] of cartItems.value.entries()) {
      let { data } = await api.get(`/products/${item.productId}`);
      cartItems.value[index].productName = data.name;
      cartItems.value[index].productPrice = data.price;
    }
  } catch (e) {
    console.error(e);
  } finally {
    isLoading.value = false; // Hide loading spinner
  }
});

// Lower item quantity by 1 (minimum is 1)
const decrease = (item) => {
  isSyncing.value = true;
  if (item.quantity > 1) {
    item.quantity--;
    item.subtotal -= item.productPrice;
    syncCartQuantity(item);
  }
};

// Raise item quantity by 1
const increase = (item) => {
  isSyncing.value = true;
  item.quantity++;
  item.subtotal += item.productPrice;
  syncCartQuantity(item);
};

// Handle typing a number directly into the quantity box
const manualInput = (item) => {
  isSyncing.value = true;
  // Reset to 1 if invalid or less than 1
  if (item.quantity < 1 || isNaN(item.quantity)) {
    item.quantity = 1;
  }

  item.subtotal = item.productPrice * item.quantity;
  syncCartQuantity(item);
};

// Stores per-product timers so rapid clicks don't spam the API
const debounceTimers = {};

// Wait 500ms after the last quantity change, then save it to the backend
const syncCartQuantity = (item) => {
  if (debounceTimers[item.productId]) {
    clearTimeout(debounceTimers[item.productId]);
  }

  debounceTimers[item.productId] = setTimeout(async () => {
    try {
      await api.patch("/cart/update-cart-quantity", {
        productId: item.productId,
        quantity: item.quantity,
      });
    } catch (e) {
      notyf.error("Updating Quantity failed");
    } finally {
      isSyncing.value = false;
    }
  }, 500);
};

// Remove a single item from the cart
const remove = async (id) => {
  try {
    let response = await api.patch(`/cart/${id}/remove-from-cart`);
    const index = cartItems.value.findIndex((product) => product.productId === id);

    // Remove item locally if the server confirms deletion
    if (index !== -1 && response.status == 200) {
      cartItems.value.splice(index, 1);
      notyf.success("Item removed from cart.");
    }
  } catch (e) {
    notyf.error("Failed to remove item.");
  }
};

// Remove all items from the cart
const clear = async () => {
  try {
    let response = await api.put(`/cart/clear-cart`);
    if (response.status === 200) {
      cartItems.value = [];
      notyf.success("Cart cleared successfully.");
    }
  } catch (e) {
    notyf.error("Failed to clear cart.");
  }
};

// Place the order and return to the home page
const checkout = async () => {
  try {
    let response = await api.post(`/orders/checkout`);
    if (response.status === 201) {
      clear();
      notyf.success("Checkout successful!");
      router.push({ name: "Home" });
    }
  } catch (e) {
    notyf.error("Checkout failed. Please try again.");
  }
};

// Automatically calculate the overall cart total whenever items or quantities change
const total = computed(() => {
  return (cartItems.value || []).reduce(
    (total, item) => total + (item.productPrice || 0) * (item.quantity || 0),
    0,
  );
});
</script>

<template>
  <!-- Main page container -->
  <div class="cart-wrapper d-flex align-items-start justify-content-center pt-5">
    <div class="container py-4">
      <div class="row">
        <div class="col-12">
          <!-- Page title and Clear Cart button -->
          <div class="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-3">
            <div>
              <h2 class="fw-bold mb-1 cart-header-title">Shopping Cart</h2>
              <p class="small mb-0 cart-header-subtitle">Review your selected items and proceed to secure checkout</p>
            </div>

            <!-- Only show Clear Cart when at least one item is present -->
            <div class="d-flex align-items-center gap-2" v-if="cartItems && cartItems.length > 0">
              <button
                class="btn cart-btn-outline-danger rounded-pill px-4 py-2 fw-medium shadow-sm"
                type="button"
                @click="clear()"
              >
                <i class="bi bi-trash3 me-1"></i> Clear Cart
              </button>
            </div>
          </div>

          <!-- Cart table card -->
          <div class="cart-table-card rounded-4 p-3 p-md-4 shadow-sm">
            <div class="table-responsive">
              <table class="table table-hover align-middle mb-0 cart-table">
                <thead>
                  <tr>
                    <th scope="col" class="py-3 ps-3">Product Name</th>
                    <th scope="col" class="py-3">Price</th>
                    <th scope="col" class="py-3">Quantity</th>
                    <th scope="col" class="py-3">Subtotal</th>
                    <th scope="col" class="py-3 text-center cart-actions-col">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <!-- Shown while cart data is still loading -->
                  <tr v-if="isLoading">
                    <td colspan="5" class="text-center py-5">
                      <div class="spinner-border cart-text-brand me-2" role="status"></div>
                      <span class="text-muted fw-medium">Loading your cart...</span>
                    </td>
                  </tr>

                  <!-- Shown when the cart has no items -->
                  <tr v-else-if="!cartItems || cartItems.length === 0">
                    <td colspan="5" class="text-center py-5">
                      <i class="bi bi-cart-x fs-1 text-muted d-block mb-2"></i>
                      <span class="text-muted fw-medium d-block mb-3">Your shopping cart is currently empty.</span>
                      <router-link
                        :to="{ name: 'Product' }"
                        class="btn cart-btn-brand rounded-pill px-4 py-2 fw-semibold"
                      >
                        Explore Products <i class="bi bi-arrow-right ms-1"></i>
                      </router-link>
                    </td>
                  </tr>

                  <!-- One row per item in the cart -->
                  <tr v-else v-for="item in cartItems" :key="item.productId">
                    <td class="ps-3 fw-semibold cart-text-main">
                      {{ item.productName }}
                    </td>
                    <!-- Format unit price in Pesos with 2 decimals -->
                    <td class="text-muted">
                      ₱{{ Number(item.productPrice || 0).toLocaleString("en-US", { minimumFractionDigits: 2 }) }}
                    </td>
                    <!-- Quantity stepper (- / input / +) -->
                    <td>
                      <div class="input-group input-group-sm cart-qty-group">
                        <button
                          class="btn btn-outline-secondary shadow-none"
                          type="button"
                          @click="decrease(item)"
                          :disabled="item.quantity <= 1"
                        >
                          -
                        </button>
                        <input
                          type="number"
                          class="form-control text-center shadow-none cart-bg-surface"
                          v-model.number="item.quantity"
                          min="1"
                          @input="manualInput(item)"
                        />
                        <button class="btn btn-outline-secondary shadow-none" type="button" @click="increase(item)">
                          +
                        </button>
                      </div>
                    </td>
                    <!-- Item subtotal (price * quantity) -->
                    <td class="fw-bold cart-text-main">
                      ₱{{
                        Number((item.productPrice || 0) * (item.quantity || 0)).toLocaleString("en-US", {
                          minimumFractionDigits: 2,
                        })
                      }}
                    </td>
                    <!-- Remove item button -->
                    <td class="text-center">
                      <button
                        class="btn cart-btn-outline-danger btn-sm rounded-pill px-3 fw-medium"
                        type="button"
                        @click="remove(item.productId)"
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <!-- Total amount and checkout button -->
            <div
              v-if="cartItems && cartItems.length > 0"
              class="d-flex flex-column flex-sm-row justify-content-between align-items-center pt-4 border-top mt-3 gap-3"
            >
              <div class="fs-5 fw-bold cart-text-main">
                Total Amount:
                <span class="cart-text-brand"
                  >₱{{ Number(total || 0).toLocaleString("en-US", { minimumFractionDigits: 2 }) }}</span
                >
              </div>

              <!-- Disable button while quantity updates are still syncing -->
              <button
                class="btn cart-btn-brand px-5 py-3 rounded-pill fw-semibold shadow-sm"
                type="button"
                @click="checkout()"
                :disabled="isSyncing"
              >
                {{ isSyncing ? "Syncing ..." : "Proceed to Checkout" }} <i class="bi bi-shield-check ms-1"></i>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>