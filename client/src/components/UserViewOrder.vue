<script setup>
// Vue utilities, toast notifications, and API client
import { ref, onMounted, computed, watch } from "vue";
import { Notyf } from "notyf";
import api from "../api.js";

// Reactive state for user orders, loading spinner, and toast alerts
const orders = ref([]);
const isLoading = ref(true);
const notyf = new Notyf();

// Fetch the logged-in user's orders and look up each ordered product's name
onMounted(async () => {
  try {
    const response = await api.get("/orders/my-orders");

    // Support both direct array responses and wrapped { orders } or { result } objects
    const ordersData = Array.isArray(response.data)
      ? response.data
      : response.data.orders || response.data.result || [];

    for (const order of ordersData) {
      // Default missing statuses to "Pending"
      order.status = order.status || "Pending";

      // Fetch product names for each item in productsOrdered
      order.productNames = [];
      if (order.productsOrdered && Array.isArray(order.productsOrdered)) {
        for (const product of order.productsOrdered) {
          try {
            let { data } = await api.get(`/products/${product.productId}`);
            order.productNames.push(data.name);
          } catch (prodErr) {
            // Fall back to "Product" if an item lookup fails
            console.error(`Failed to fetch product ${product.productId}`, prodErr);
            order.productNames.push("Product");
          }
        }
      }
    }

    // Sort orders newest-first by order date
    orders.value = [...ordersData].sort((a, b) => {
      const dateA = new Date(a.orderedOn || 0);
      const dateB = new Date(b.orderedOn || 0);
      return dateB - dateA;
    });
  } catch (error) {
    // Treat 404 as no orders found; show toast alert for other errors
    if (error.response && error.response.status === 404) {
      orders.value = [];
    } else {
      notyf.error("Failed to fetch your orders. Please try again.");
    }
  } finally {
    isLoading.value = false; // Hide loading spinner
  }
});

// Pick the matching badge CSS class based on order status
const getStatusBadgeClass = (status) => {
  const normalized = String(status || "Pending")
    .trim()
    .toLowerCase();

  if (normalized === "cancelled" || normalized === "canceled") {
    return "user-view-order-badge-danger";
  }
  if (normalized === "delivered" || normalized === "completed") {
    return "user-view-order-badge-success";
  }
  if (normalized === "shipped") {
    return "user-view-order-badge-info";
  }
  if (normalized === "processing") {
    return "user-view-order-badge-primary";
  }
  return "user-view-order-badge-pending";
};

// Format date strings into a readable date and time
const formatDate = (dateString) => {
  if (!dateString) return "N/A";
  const options = { year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" };
  return new Date(dateString).toLocaleDateString("en-US", options);
};

// Pagination settings (10 orders per page)
const currentPage = ref(1);
const itemsPerPage = 10;

// Total number of pages (at least 1)
const totalPages = computed(() => {
  return Math.ceil((orders.value?.length || 0) / itemsPerPage) || 1;
});

// Orders slice for the active page
const paginatedOrders = computed(() => {
  if (!orders.value) return [];
  const start = (currentPage.value - 1) * itemsPerPage;
  const end = start + itemsPerPage;
  return orders.value.slice(start, end);
});

// Switch to a valid page number
const goToPage = (page) => {
  if (page >= 1 && page <= totalPages.value) {
    currentPage.value = page;
  }
};

// Reset to page 1 if total pages drops below currentPage
watch(
  () => orders.value?.length,
  () => {
    if (currentPage.value > totalPages.value) {
      currentPage.value = 1;
    }
  },
);
</script>

<template>
  <!-- Main user order history page container -->
  <div class="user-view-order-wrapper d-flex align-items-start justify-content-center pt-5">
    <div class="container py-4">
      <!-- Page title and subtitle -->
      <div class="mb-4">
        <h2 class="fw-bold mb-1">My Orders</h2>
        <p class="small mb-0 text-muted">View your order history, purchased items, dates, and order status</p>
      </div>

      <!-- Orders table card -->
      <div class="user-view-order-table-card rounded-4 p-3 p-md-4 shadow-sm">
        <div class="table-responsive">
          <table class="table table-hover align-middle mb-0 user-view-order-table">
            <thead>
              <tr>
                <th scope="col" class="py-3 ps-3">Order ID</th>
                <th scope="col" class="py-3">Items Ordered</th>
                <th scope="col" class="py-3">Date Ordered</th>
                <th scope="col" class="py-3 text-center">Status</th>
                <th scope="col" class="py-3 text-end pe-3">Total Price</th>
              </tr>
            </thead>
            <tbody>
              <!-- Loading spinner while orders are loading -->
              <tr v-if="isLoading">
                <td colspan="5" class="text-center py-5">
                  <div class="spinner-border user-view-order-text-brand me-2" role="status"></div>
                  <span class="text-muted fw-medium">Loading your orders...</span>
                </td>
              </tr>

              <!-- Empty state when user has no orders -->
              <tr v-else-if="!orders || orders.length === 0">
                <td colspan="5" class="text-center py-5">
                  <i class="bi bi-bag-x fs-1 text-muted d-block mb-2"></i>
                  <span class="text-muted fw-medium">You haven't placed any orders yet.</span>
                </td>
              </tr>

              <!-- Render one row per order on the current page -->
              <tr v-else v-for="order in paginatedOrders" :key="order._id || order.id">
                <!-- Shortened Order ID (last 6 characters; full ID shown on hover) -->
                <td class="ps-3 font-monospace text-muted small" :title="order._id">
                  #{{ order._id ? order._id.slice(-6) : "N/A" }}
                </td>
                <!-- List each ordered item with its quantity -->
                <td class="text-muted small user-view-order-description-col">
                  <ul class="list-unstyled mb-0">
                    <li
                      v-for="(productName, index) in order.productNames"
                      :key="index"
                      class="text-truncate user-view-order-text-main fw-medium"
                    >
                      {{ order.productsOrdered[index]?.quantity || 1 }}x {{ productName }}
                    </li>
                  </ul>
                </td>
                <!-- Formatted date when the order was placed -->
                <td class="text-muted small">
                  {{ formatDate(order.orderedOn) }}
                </td>
                <!-- Colored status pill badge -->
                <td class="text-center">
                  <span class="badge px-3 py-1.5 rounded-pill fw-medium" :class="getStatusBadgeClass(order.status)">
                    {{ order.status || "Pending" }}
                  </span>
                </td>
                <!-- Formatted order total in Pesos -->
                <td class="fw-bold user-view-order-text-main text-end pe-3">
                  ₱{{ Number(order.totalPrice || 0).toLocaleString("en-US", { minimumFractionDigits: 2 }) }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Pagination bar (shown when there are more than 10 orders) -->
        <div
          v-if="orders && orders.length > itemsPerPage"
          class="d-flex flex-column flex-sm-row justify-content-between align-items-center pt-4 border-top mt-3 gap-3 user-view-order-pagination-bar"
        >
          <!-- Item range summary -->
          <span class="small text-muted">
            Showing
            <span class="fw-semibold user-view-order-text-main">{{ (currentPage - 1) * itemsPerPage + 1 }}</span> to
            <span class="fw-semibold user-view-order-text-main">{{
              Math.min(currentPage * itemsPerPage, orders.length)
            }}</span>
            of <span class="fw-semibold user-view-order-text-main">{{ orders.length }}</span> items
          </span>

          <!-- Previous, page number, and next buttons -->
          <ul class="pagination pagination-sm mb-0 user-view-order-pagination">
            <!-- Previous page button -->
            <li class="page-item" :class="{ disabled: currentPage === 1 }">
              <button class="page-link shadow-none" @click="goToPage(currentPage - 1)" aria-label="Previous">
                <i class="bi bi-chevron-left"></i>
              </button>
            </li>

            <!-- Page number buttons -->
            <li v-for="page in totalPages" :key="page" class="page-item" :class="{ active: currentPage === page }">
              <button class="page-link shadow-none" @click="goToPage(page)">
                {{ page }}
              </button>
            </li>

            <!-- Next page button -->
            <li class="page-item" :class="{ disabled: currentPage === totalPages }">
              <button class="page-link shadow-none" @click="goToPage(currentPage + 1)" aria-label="Next">
                <i class="bi bi-chevron-right"></i>
              </button>
            </li>
          </ul>
        </div>
      </div>
    </div>
  </div>
</template>