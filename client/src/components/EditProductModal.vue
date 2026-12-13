<script setup>
// Vue utilities, toast notifications, and API client
import { ref, computed, watch } from "vue";
import { Notyf } from "notyf";
import api from "../api.js";

// Props passed from parent: modal visibility and the product to edit
const props = defineProps({
  isOpen: {
    type: Boolean,
    required: true,
  },
  product: {
    type: Object,
    default: null,
  },
});

// Events sent back to parent when closed or saved
const emit = defineEmits(["close", "updated"]);

const notyf = new Notyf(); // Shows success or error popup alerts

// Editable fields and loading/saving flags
const form = ref({
  productId: "",
  name: "",
  description: "",
  price: "",
  isLoadingDetails: false,
  isSubmitting: false,
});

// Ensure product ID, name, description, and numeric price are present
const isFormValid = computed(() => {
  return (
    Boolean(form.value.productId) &&
    String(form.value.name ?? "").trim() !== "" &&
    String(form.value.description ?? "").trim() !== "" &&
    form.value.price !== "" &&
    !Number.isNaN(Number(form.value.price))
  );
});

// Fill form with existing product data, then fetch fresh details from the server
const loadLatestDetails = async (productData) => {
  if (!productData?._id) return;

  form.value = {
    productId: productData._id,
    name: productData.name || "",
    description: productData.description || "",
    price: productData.price ?? "",
    isLoadingDetails: true,
    isSubmitting: false,
  };

  try {
    const { data } = await api.get(`/products/${productData._id}`);
    if (data) {
      form.value.name = data.name ?? form.value.name;
      form.value.description = data.description ?? form.value.description;
      form.value.price = data.price ?? form.value.price;
    }
  } catch (error) {
    // Keep initial productData values if the refresh request fails
    notyf.error("Failed to fetch latest product details. Showing cached data.");
  } finally {
    form.value.isLoadingDetails = false;
  }
};

// Load product details whenever the modal opens or the target product changes
watch(
  () => [props.isOpen, props.product],
  ([open, productData]) => {
    if (open && productData?._id) {
      loadLatestDetails(productData);
    }
  },
  { immediate: true },
);

// Close the modal unless a save request is in progress
const closeModal = () => {
  if (form.value.isSubmitting) return;
  emit("close");
};

// Send updated product fields to the backend
const handleUpdateProduct = async () => {
  if (!isFormValid.value || !form.value.productId || form.value.isSubmitting) return;

  form.value.isSubmitting = true;

  try {
    const payload = {
      name: form.value.name.trim(),
      description: form.value.description.trim(),
      price: Number(form.value.price),
    };

    const res = await api.patch(`/products/${form.value.productId}/update`, payload);

    notyf.success(res.data?.message || "Product Updated Successfully");
    emit("updated", {
      _id: form.value.productId,
      ...payload,
    }); // Update parent list
    emit("close"); // Close modal
  } catch (e) {
    if (e.response && (e.response.status === 400 || e.response.status === 409 || e.response.status === 404)) {
      notyf.error(e.response.data.message || e.response.data.error);
    } else {
      notyf.error("Failed to update product. Please try again.");
    }
  } finally {
    form.value.isSubmitting = false;
  }
};
</script>

<template>
  <!-- Fade animation wrapper for the modal -->
  <Transition name="edit-modal-fade">
    <!-- Backdrop; clicking outside (.self) closes the modal -->
    <div v-if="isOpen" class="edit-modal-backdrop" role="dialog" aria-modal="true" @click.self="closeModal">
      <div class="edit-modal-dialog rounded-4 p-4 p-sm-5">
        <!-- Modal header with short product ID and close (X) button -->
        <div class="d-flex align-items-start justify-content-between gap-3 mb-4">
          <div class="d-flex align-items-center gap-3">
            <div class="edit-modal-icon">
              <i class="bi bi-pencil-square fs-4"></i>
            </div>
            <div>
              <h5 class="edit-modal-title fw-bold mb-0">Update Product</h5>
              <p class="edit-modal-desc small mb-0">
                Modify details and pricing for
                <span class="font-monospace edit-modal-id"> #{{ form.productId?.slice(-6) }} </span>
              </p>
            </div>
          </div>

          <button
            type="button"
            class="edit-modal-close"
            aria-label="Close update modal"
            :disabled="form.isSubmitting"
            @click="closeModal"
          >
            <i class="bi bi-x-lg"></i>
          </button>
        </div>

        <!-- Loading indicator while fetching latest product details -->
        <div v-if="form.isLoadingDetails" class="text-center py-4">
          <div class="spinner-border spinner-border-sm edit-modal-spinner me-2" role="status"></div>
          <span class="small edit-modal-desc">Loading product details...</span>
        </div>

        <!-- Edit product form (.prevent stops normal page reload) -->
        <form v-else @submit.prevent="handleUpdateProduct">
          <!-- Product Name field -->
          <div class="mb-3">
            <label for="editProductNameInput" class="form-label fw-medium small edit-modal-label"> Product Name </label>
            <div class="input-group">
              <span class="input-group-text edit-modal-addon">
                <i class="bi bi-tag"></i>
              </span>
              <input
                id="editProductNameInput"
                v-model="form.name"
                type="text"
                class="form-control edit-modal-input shadow-none"
                placeholder="Enter product name"
              />
            </div>
          </div>

          <!-- Product Description field -->
          <div class="mb-3">
            <label for="editProductDescriptionInput" class="form-label fw-medium small edit-modal-label">
              Description
            </label>
            <div class="input-group">
              <span class="input-group-text edit-modal-addon align-items-start pt-3">
                <i class="bi bi-card-text"></i>
              </span>
              <textarea
                id="editProductDescriptionInput"
                v-model="form.description"
                rows="4"
                class="form-control edit-modal-input shadow-none"
                placeholder="Enter product description"
              ></textarea>
            </div>
          </div>

          <!-- Product Price field (in Pesos) -->
          <div class="mb-4">
            <label for="editProductPriceInput" class="form-label fw-medium small edit-modal-label"> Price </label>
            <div class="input-group">
              <span class="input-group-text edit-modal-addon fw-bold">₱</span>
              <input
                id="editProductPriceInput"
                v-model="form.price"
                type="number"
                step="0.01"
                class="form-control edit-modal-input shadow-none"
                placeholder="Enter product price"
              />
            </div>
          </div>

          <!-- Cancel and Save Changes buttons -->
          <div class="d-flex justify-content-end gap-2 pt-2">
            <button
              type="button"
              class="btn btn-sm rounded-pill px-4 py-2 fw-medium edit-modal-btn-cancel"
              :disabled="form.isSubmitting"
              @click="closeModal"
            >
              Cancel
            </button>
            <button
              type="submit"
              class="btn btn-sm rounded-pill px-4 py-2 fw-semibold edit-modal-btn-submit"
              :disabled="!isFormValid || form.isSubmitting"
            >
              <span v-if="form.isSubmitting" class="spinner-border spinner-border-sm me-1" role="status"></span>
              {{ form.isSubmitting ? "Updating..." : "Save Changes" }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </Transition>
</template>