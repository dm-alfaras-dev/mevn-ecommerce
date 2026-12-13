<script setup>
// Vue utilities, toast notifications, API client, and product modal components
import { ref, onBeforeMount, computed, watch } from "vue";
import { Notyf } from "notyf";
import api from "../api.js";
import AddProductModal from "./AddProductModal.vue";
import EditProductModal from "./EditProductModal.vue";
import ProductStatusModal from "./ProductStatusModal.vue";

const products = ref([]); // Stores all products (active and archived)
const isLoading = ref(true); // True while fetching products from the server
const notyf = new Notyf(); // Shows success or error popup alerts

// State for the Add Product modal
const isAddModalOpen = ref(false);

// State for the Edit Product modal and the product being edited
const editingProduct = ref(null);
const isEditModalOpen = ref(false);

// State for the Activate / Disable confirmation modal
const statusModal = ref({
  isOpen: false,
  actionType: null, // "archive" | "activate"
  product: null,
});

// Summary counts for the top stat cards
const totalCount = computed(() => products.value?.length || 0);
const activeCount = computed(() => products.value?.filter((p) => p.isActive).length || 0);
const archivedCount = computed(() => products.value?.filter((p) => !p.isActive).length || 0);

// Fetch all products from the backend and sort newest-first
const fetchProducts = async () => {
  try {
    const { data } = await api.get("/products/all");
    products.value = data.products
      ? [...data.products].sort((a, b) => {
          return new Date(b.createdOn) - new Date(a.createdOn);
        })
      : [];
  } catch (error) {
    if (error.response && error.response.status === 404) {
      products.value = [];
    } else {
      notyf.error("Failed to fetch products. Please try again.");
    }
  } finally {
    isLoading.value = false; // Hide loading spinner
  }
};

// Load products before the component renders
onBeforeMount(() => {
  fetchProducts();
});

// Open and close handlers for Add Product modal
const openAddModal = () => {
  isAddModalOpen.value = true;
};

const closeAddModal = () => {
  isAddModalOpen.value = false;
};

// Add newly created product to the list (or reload list if no ID returned)
const handleProductCreated = async (createdProduct) => {
  if (createdProduct && createdProduct._id) {
    products.value = [createdProduct, ...products.value];
    currentPage.value = 1;
  } else {
    await fetchProducts();
    currentPage.value = 1;
  }
};

// Open Edit modal with a shallow copy of the selected product
const openEditModal = (product) => {
  if (!product?._id) return;
  editingProduct.value = { ...product };
  isEditModalOpen.value = true;
};

// Close Edit modal and clear editingProduct
const closeEditModal = () => {
  isEditModalOpen.value = false;
  editingProduct.value = null;
};

// Update the matching product in the local list after editing
const handleProductUpdated = (updatedData) => {
  const target = products.value.find((p) => p._id === updatedData._id);
  if (target) {
    target.name = updatedData.name;
    target.description = updatedData.description;
    target.price = updatedData.price;
  }
};

// Open confirmation modal to archive ("disable") or activate a product
const openStatusModal = (actionType, product) => {
  statusModal.value = {
    isOpen: true,
    actionType,
    product,
  };
};

// Close status modal and reset its state
const closeStatusModal = () => {
  statusModal.value.isOpen = false;
  statusModal.value.actionType = null;
  statusModal.value.product = null;
};

// Update product's active/inactive status locally after confirmation
const handleStatusChanged = ({ _id, isActive }) => {
  const target = products.value.find((p) => p._id === _id);
  if (target) {
    target.isActive = isActive;
  }
};

// Pagination settings (10 products per page)
const currentPage = ref(1);
const itemsPerPage = 10;

// Total number of pages needed
const totalPages = computed(() => {
  return Math.ceil((products.value?.length || 0) / itemsPerPage) || 1;
});

// Products slice for the current page
const paginatedProducts = computed(() => {
  if (!products.value) return [];
  const start = (currentPage.value - 1) * itemsPerPage;
  const end = start + itemsPerPage;
  return products.value.slice(start, end);
});

// Switch to a valid page number
const goToPage = (page) => {
  if (page >= 1 && page <= totalPages.value) {
    currentPage.value = page;
  }
};

// Reset to page 1 if total pages becomes smaller than currentPage
watch(
  () => products.value?.length,
  () => {
    if (currentPage.value > totalPages.value) {
      currentPage.value = 1;
    }
  },
);
</script>

<template>
  <!-- Main admin inventory page container -->
  <div class="admin-product-list-wrapper d-flex align-items-start justify-content-center pt-4 pb-5">
    <div class="container py-3">
      <!-- Page header and Add Product button -->
      <div class="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-3">
        <div>
          <span class="admin-product-list-eyebrow text-uppercase fw-semibold">Catalog Management</span>
          <h2 class="admin-product-list-title fw-bold mb-1 mt-1">Products Inventory</h2>
          <p class="admin-product-list-subtitle small mb-0">
            Manage product listings, pricing, and availability status
          </p>
        </div>

        <button
          type="button"
          class="btn rounded-pill px-4 py-2 fw-semibold admin-product-list-btn-add"
          @click="openAddModal"
        >
          <i class="bi bi-plus-lg me-1"></i>Add Product
        </button>
      </div>

      <!-- Summary cards: Total, Active, and Archived products -->
      <div class="row g-3 mb-4">
        <!-- Total products count -->
        <div class="col-sm-4">
          <div class="admin-product-list-stat-card rounded-3 p-3 d-flex align-items-center justify-content-between">
            <div>
              <div class="admin-product-list-muted small">Total Products</div>
              <div class="admin-product-list-stat-value fw-bold fs-4 mt-1">{{ totalCount }}</div>
            </div>
            <div class="admin-product-list-stat-icon admin-product-list-stat-icon--neutral">
              <i class="bi bi-box-seam fs-5"></i>
            </div>
          </div>
        </div>

        <!-- Active listings count -->
        <div class="col-sm-4">
          <div class="admin-product-list-stat-card rounded-3 p-3 d-flex align-items-center justify-content-between">
            <div>
              <div class="admin-product-list-muted small">Active Listings</div>
              <div class="admin-product-list-stat-value fw-bold fs-4 mt-1">{{ activeCount }}</div>
            </div>
            <div class="admin-product-list-stat-icon admin-product-list-stat-icon--success">
              <i class="bi bi-check2-circle fs-5"></i>
            </div>
          </div>
        </div>

        <!-- Archived / disabled products count -->
        <div class="col-sm-4">
          <div class="admin-product-list-stat-card rounded-3 p-3 d-flex align-items-center justify-content-between">
            <div>
              <div class="admin-product-list-muted small">Archived / Disabled</div>
              <div class="admin-product-list-stat-value fw-bold fs-4 mt-1">{{ archivedCount }}</div>
            </div>
            <div class="admin-product-list-stat-icon admin-product-list-stat-icon--danger">
              <i class="bi bi-archive fs-5"></i>
            </div>
          </div>
        </div>
      </div>

      <!-- Products table card -->
      <div class="admin-product-list-card rounded-4 overflow-hidden">
        <div class="table-responsive">
          <table class="table align-middle mb-0 admin-product-list-table">
            <thead>
              <tr>
                <th scope="col" class="ps-4">ID</th>
                <th scope="col">Product</th>
                <th scope="col">Description</th>
                <th scope="col">Price</th>
                <th scope="col">Status</th>
                <th scope="col" class="text-end pe-4 admin-product-list-actions-col">Actions</th>
              </tr>
            </thead>
            <tbody>
              <!-- Loading spinner while fetching products -->
              <tr v-if="isLoading">
                <td colspan="6" class="text-center py-5">
                  <div class="spinner-border admin-product-list-spinner me-2" role="status"></div>
                  <span class="admin-product-list-muted fw-medium">Loading products...</span>
                </td>
              </tr>

              <!-- Empty state when no products exist -->
              <tr v-else-if="!products || products.length === 0">
                <td colspan="6" class="text-center py-5">
                  <i class="bi bi-box-seam fs-2 admin-product-list-muted d-block mb-2"></i>
                  <div class="admin-product-list-text-main fw-semibold mb-1">No products found</div>
                  <div class="admin-product-list-muted small">Click "Add Product" to create your first listing.</div>
                </td>
              </tr>

              <!-- Render one row per product on the current page -->
              <tr v-else v-for="product in paginatedProducts" :key="product._id" class="admin-product-list-row">
                <!-- Shortened product ID (last 6 characters) -->
                <td class="ps-4">
                  <span class="admin-product-list-id-pill font-monospace small"> #{{ product._id.slice(-6) }} </span>
                </td>
                <!-- Product name -->
                <td>
                  <div class="fw-semibold admin-product-list-text-main">{{ product.name }}</div>
                </td>
                <!-- Truncated product description -->
                <td class="admin-product-list-desc-col">
                  <div class="admin-product-list-muted small text-truncate">
                    {{ product.description }}
                  </div>
                </td>
                <!-- Formatted price in Pesos -->
                <td>
                  <span class="fw-bold admin-product-list-price">
                    ₱{{ Number(product.price).toLocaleString("en-US", { minimumFractionDigits: 2 }) }}
                  </span>
                </td>
                <!-- Status badge: Available vs. Unavailable -->
                <td>
                  <span v-if="product.isActive" class="admin-product-list-badge admin-product-list-badge--active">
                    <span class="admin-product-list-dot admin-product-list-dot--active"></span>
                    Available
                  </span>
                  <span v-else class="admin-product-list-badge admin-product-list-badge--inactive">
                    <span class="admin-product-list-dot admin-product-list-dot--inactive"></span>
                    Unavailable
                  </span>
                </td>
                <!-- Row action buttons: Update and Disable/Activate -->
                <td class="pe-4">
                  <div class="d-flex justify-content-end align-items-center gap-2">
                    <button
                      type="button"
                      class="btn btn-sm rounded-pill px-3 fw-medium admin-product-list-btn-edit"
                      @click="openEditModal(product)"
                    >
                      <i class="bi bi-pencil me-1"></i>Update
                    </button>
                    <button
                      v-if="product.isActive"
                      class="btn btn-sm rounded-pill px-3 fw-medium admin-product-list-btn-disable"
                      @click="openStatusModal('archive', product)"
                    >
                      Disable
                    </button>
                    <button
                      v-else
                      class="btn btn-sm rounded-pill px-3 fw-medium admin-product-list-btn-activate"
                      @click="openStatusModal('activate', product)"
                    >
                      Activate
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Pagination controls (shown when there are more than 10 products) -->
        <div
          v-if="products && products.length > itemsPerPage"
          class="admin-product-list-pagination-bar d-flex flex-column flex-sm-row justify-content-between align-items-center px-4 py-3 border-top gap-3"
        >
          <!-- Range summary text -->
          <span class="small admin-product-list-muted">
            Showing
            <span class="fw-semibold admin-product-list-text-main">{{ (currentPage - 1) * itemsPerPage + 1 }}</span>
            to
            <span class="fw-semibold admin-product-list-text-main">
              {{ Math.min(currentPage * itemsPerPage, products.length) }}
            </span>
            of
            <span class="fw-semibold admin-product-list-text-main">{{ products.length }}</span>
            products
          </span>

          <!-- Previous, page number, and next buttons -->
          <ul class="pagination pagination-sm mb-0 admin-product-list-pagination">
            <li class="page-item" :class="{ disabled: currentPage === 1 }">
              <button class="page-link shadow-none" @click="goToPage(currentPage - 1)" aria-label="Previous">
                <i class="bi bi-chevron-left"></i>
              </button>
            </li>

            <li v-for="page in totalPages" :key="page" class="page-item" :class="{ active: currentPage === page }">
              <button class="page-link shadow-none" @click="goToPage(page)">
                {{ page }}
              </button>
            </li>

            <li class="page-item" :class="{ disabled: currentPage === totalPages }">
              <button class="page-link shadow-none" @click="goToPage(currentPage + 1)" aria-label="Next">
                <i class="bi bi-chevron-right"></i>
              </button>
            </li>
          </ul>
        </div>
      </div>
    </div>

    <!-- Modal to create a new product -->
    <AddProductModal :is-open="isAddModalOpen" @close="closeAddModal" @created="handleProductCreated" />

    <!-- Modal to edit an existing product -->
    <EditProductModal
      :is-open="isEditModalOpen"
      :product="editingProduct"
      @close="closeEditModal"
      @updated="handleProductUpdated"
    />

    <!-- Modal to confirm activating or disabling a product -->
    <ProductStatusModal
      :is-open="statusModal.isOpen"
      :action-type="statusModal.actionType"
      :product="statusModal.product"
      @close="closeStatusModal"
      @status-changed="handleStatusChanged"
    />
  </div>
</template>