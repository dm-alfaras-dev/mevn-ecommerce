<script setup>
// Vue utilities, toast notifications, and API client
import { ref, onMounted, computed, watch } from "vue";
import { Notyf } from "notyf";
import api from "../api.js";

const orders = ref([]); // Stores all customer orders
const isLoading = ref(true); // True while orders and product names are loading
const updatingOrderId = ref(null); // Tracks which order's status is currently saving
const notyf = new Notyf(); // Shows success or error popup alerts

// Load all orders and attach product names when the component mounts
onMounted(async () => {
  try {
    const response = await api.get("/orders/all-orders");

    // Handle different possible response shapes from the API
    const ordersData = Array.isArray(response.data)
      ? response.data
      : response.data.orders || response.data.result || [];

    for (const order of ordersData) {
      // Save originalStatus so we can roll back if the update fails
      order.originalStatus = order.status || "Pending";
      order.status = order.status || "Pending";

      // Fetch each ordered product's name
      order.productNames = [];
      if (order.productsOrdered && Array.isArray(order.productsOrdered)) {
        for (const product of order.productsOrdered) {
          try {
            let { data } = await api.get(`/products/${product.productId}`);
            order.productNames.push(data.name);
          } catch (prodErr) {
            console.error(`Failed to fetch product ${product.productId}`, prodErr);
            order.productNames.push("Product"); // Fallback name if lookup fails
          }
        }
      }
    }

    // Sort orders newest-first by date
    orders.value = [...ordersData].sort((a, b) => {
      const dateA = new Date(a.orderedOn || a.createdOn || a.createdAt || 0);
      const dateB = new Date(b.orderedOn || b.createdOn || b.createdAt || 0);
      return dateB - dateA;
    });
  } catch (error) {
    if (error.response && error.response.status === 404) {
      orders.value = [];
    } else {
      notyf.error("Failed to fetch orders. Please try again.");
    }
  } finally {
    isLoading.value = false; // Hide loading spinner
  }
});

// Save a changed order status to the backend
const updateOrderStatus = async (order) => {
  const previousStatus = order.originalStatus;
  const newStatus = order.status;

  if (previousStatus === newStatus) return; // Nothing changed

  updatingOrderId.value = order._id; // Disable this order's dropdown while saving

  try {
    const { data } = await api.patch(`/orders/${order._id}/status`, {
      status: newStatus,
    });

    const updatedStatus = data?.order?.status || newStatus;
    order.status = updatedStatus;
    order.originalStatus = updatedStatus;
    notyf.success(data?.message || `Order status updated to "${updatedStatus}"`);
  } catch (error) {
    // Revert dropdown back to previous status if the request fails
    order.status = previousStatus;
    const errorMessage =
      error.response?.data?.error ||
      error.response?.data?.message ||
      "Failed to update order status. Please try again.";
    notyf.error(errorMessage);
  } finally {
    updatingOrderId.value = null;
  }
};

// Format ISO date strings into a readable date and time
const formatDate = (dateString) => {
  if (!dateString) return "N/A";
  const options = { year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" };
  return new Date(dateString).toLocaleDateString("en-US", options);
};

// Pagination settings (10 orders per page)
const currentPage = ref(1);
const itemsPerPage = 10;

// Total number of pages needed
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

// Reset to page 1 if total pages shrinks below currentPage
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
  <!-- Main admin orders page container -->
  <div class="admin-view-order-wrapper d-flex align-items-start justify-content-center pt-5">
    <div class="container py-4">
      <!-- Page heading -->
      <div class="mb-4">
        <h2 class="fw-bold mb-1">Admin Dashboard - All Orders</h2>
        <p class="small mb-0 text-muted">Monitor customer orders, ordered items, dates and status</p>
      </div>

      <!-- Orders table card -->
      <div class="admin-view-order-table-card rounded-4 p-3 p-md-4 shadow-sm">
        <div class="table-responsive">
          <table class="table table-hover align-middle mb-0 admin-view-order-table">
            <thead>
              <tr>
                <th scope="col" class="py-3 ps-3">Order ID</th>
                <th scope="col" class="py-3">Customer ID</th>
                <th scope="col" class="py-3">Items Ordered</th>
                <th scope="col" class="py-3">Total Price</th>
                <th scope="col" class="py-3">Date Ordered</th>
                <th scope="col" class="py-3 text-center admin-view-order-actions-col">Status</th>
              </tr>
            </thead>
            <tbody>
              <!-- Loading spinner row while fetching data -->
              <tr v-if="isLoading">
                <td colspan="6" class="text-center py-5">
                  <div class="spinner-border admin-view-order-text-brand me-2" role="status"></div>
                  <span class="text-muted fw-medium">Loading orders...</span>
                </td>
              </tr>

              <!-- Empty state when there are no orders -->
              <tr v-else-if="!orders || orders.length === 0">
                <td colspan="6" class="text-center py-5">
                  <i class="bi bi-file-earmark-text fs-1 text-muted d-block mb-2"></i>
                  <span class="text-muted fw-medium">No orders found.</span>
                </td>
              </tr>

              <!-- Render one row per order on the current page -->
              <tr v-else v-for="order in paginatedOrders" :key="order._id">
                <!-- Last 6 characters of Order ID (full ID shown on hover) -->
                <td class="ps-3 font-monospace text-muted small" :title="order._id">
                  {{ order._id ? order._id.slice(-6) : "N/A" }}
                </td>
                <!-- Last 6 characters of Customer ID (full ID shown on hover) -->
                <td class="text-muted small font-monospace" :title="order.userId">
                  {{ order.userId ? order.userId.slice(-6) : "N/A" }}
                </td>
                <!-- List each ordered product with its quantity -->
                <td class="text-muted small admin-view-order-description-col">
                  <ul class="list-unstyled mb-0">
                    <li v-for="(productName, index) in order.productNames" :key="index" class="text-truncate">
- {{ order.productsOrdered[index]?.quantity || 1 }}x {{ productName }}
                    </li>
                  </ul>
                </td>
                <!-- Formatted order total in Pesos -->
                <td class="fw-bold admin-view-order-text-main">
                  ₱{{ Number(order.totalPrice).toLocaleString("en-US", { minimumFractionDigits: 2 }) }}
                </td>
                <!-- Formatted order date -->
                <td class="text-muted small">
                  {{ formatDate(order.orderedOn) }}
                </td>
                <!-- Dropdown to change and save order status -->
                <td class="text-center">
                  <select
                    v-model="order.status"
                    @change="updateOrderStatus(order)"
                    :disabled="updatingOrderId === order._id"
                    class="form-select form-select-sm admin-view-order-status-select shadow-none"
                  >
                    <option value="Pending">Pending</option>
                    <option value="Processing">Processing</option>
                    <option value="Shipped">Shipped</option>
                    <option value="Delivered">Delivered</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Pagination bar (shown when there are more than 10 orders) -->
        <div
          v-if="orders && orders.length > itemsPerPage"
          class="d-flex flex-column flex-sm-row justify-content-between align-items-center pt-4 border-top mt-3 gap-3 admin-view-order-pagination-bar"
        >
          <!-- Item range summary -->
          <span class="small text-muted">
            Showing
            <span class="fw-semibold admin-view-order-text-main">{{ (currentPage - 1) * itemsPerPage + 1 }}</span> to
            <span class="fw-semibold admin-view-order-text-main">{{
              Math.min(currentPage * itemsPerPage, orders.length)
            }}</span>
            of <span class="fw-semibold admin-view-order-text-main">{{ orders.length }}</span> items
          </span>

          <!-- Page number and previous/next buttons -->
          <ul class="pagination pagination-sm mb-0 admin-view-order-pagination">
            <!-- Previous page button -->
            <li class="page-item" :class="{ disabled: currentPage === 1 }">
              <button class="page-link shadow-none" @click="goToPage(currentPage - 1)" aria-label="Previous">
                <i class="bi bi-chevron-left"></i>
              </button>
            </li>

            <!-- Individual page buttons -->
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