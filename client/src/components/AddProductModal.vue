<script setup>
// Vue utilities, toast notifications, and API client
import { ref, computed, watch } from "vue";
import { Notyf } from "notyf";
import api from "../api.js";

// Controls whether the modal is visible from the parent component
const props = defineProps({
  isOpen: {
    type: Boolean,
    required: true,
  },
});

// Events sent back to the parent component
const emit = defineEmits(["close", "created"]);

const notyf = new Notyf(); // Shows success or error popup alerts

// Form fields and submission loading state
const form = ref({
  name: "",
  description: "",
  price: "",
  isSubmitting: false,
});

// Check that name, description, and a valid number price are entered
const isFormValid = computed(() => {
  return (
    String(form.value.name ?? "").trim() !== "" &&
    String(form.value.description ?? "").trim() !== "" &&
    form.value.price !== "" &&
    !Number.isNaN(Number(form.value.price))
  );
});

// Clear all form fields back to default
const resetForm = () => {
  form.value.name = "";
  form.value.description = "";
  form.value.price = "";
  form.value.isSubmitting = false;
};

// Reset the form every time the modal opens
watch(
  () => props.isOpen,
  (open) => {
    if (open) {
      resetForm();
    }
  },
);

// Close the modal unless a save request is currently running
const closeModal = () => {
  if (form.value.isSubmitting) return;
  emit("close");
};

// Validate and send the new product to the backend
const handleCreateProduct = async () => {
  if (!isFormValid.value || form.value.isSubmitting) return;

  form.value.isSubmitting = true; // Disable buttons and show spinner while saving

  try {
    // Clean text and convert price to a number
    const payload = {
      name: form.value.name.trim(),
      description: form.value.description.trim(),
      price: Number(form.value.price),
    };

    const res = await api.post("/products/", payload);
    const createdProduct = res.data?.product || res.data?.result || res.data;

    notyf.success(res.data?.message || "Product Created Successfully");
    emit("created", createdProduct); // Let parent add the new product to the list
    emit("close"); // Close the modal
  } catch (e) {
    // Show specific API error if available, otherwise a general error message
    if (e.response && (e.response.status === 400 || e.response.status === 409 || e.response.status === 404)) {
      notyf.error(e.response.data.message || e.response.data.error);
    } else {
      notyf.error("Failed to create product. Please try again.");
    }
  } finally {
    form.value.isSubmitting = false;
  }
};
</script>

<template>
  <!-- Fade animation wrapper for the modal -->
  <Transition name="add-modal-fade">
    <!-- Dark backdrop; clicking outside (.self) closes the modal -->
    <div v-if="isOpen" class="add-modal-backdrop" role="dialog" aria-modal="true" @click.self="closeModal">
      <div class="add-modal-dialog rounded-4 p-4 p-sm-5">
        <!-- Modal header with icon, title, and close (X) button -->
        <div class="d-flex align-items-start justify-content-between gap-3 mb-4">
          <div class="d-flex align-items-center gap-3">
            <div class="add-modal-icon">
              <i class="bi bi-plus-circle fs-4"></i>
            </div>
            <div>
              <h5 class="add-modal-title fw-bold mb-0">Add New Product</h5>
              <p class="add-modal-desc small mb-0">Enter details to add a new item to the catalog</p>
            </div>
          </div>

          <button
            type="button"
            class="add-modal-close"
            aria-label="Close add modal"
            :disabled="form.isSubmitting"
            @click="closeModal"
          >
            <i class="bi bi-x-lg"></i>
          </button>
        </div>

        <!-- Product creation form (.prevent stops page reload) -->
        <form @submit.prevent="handleCreateProduct">
          <!-- Product Name input -->
          <div class="mb-3">
            <label for="addProductNameInput" class="form-label fw-medium small add-modal-label"> Product Name </label>
            <div class="input-group">
              <span class="input-group-text add-modal-addon">
                <i class="bi bi-tag"></i>
              </span>
              <input
                id="addProductNameInput"
                v-model="form.name"
                type="text"
                class="form-control add-modal-input shadow-none"
                placeholder="Enter product name"
              />
            </div>
          </div>

          <!-- Product Description textarea -->
          <div class="mb-3">
            <label for="addProductDescriptionInput" class="form-label fw-medium small add-modal-label">
              Description
            </label>
            <div class="input-group">
              <span class="input-group-text add-modal-addon align-items-start pt-3">
                <i class="bi bi-card-text"></i>
              </span>
              <textarea
                id="addProductDescriptionInput"
                v-model="form.description"
                rows="4"
                class="form-control add-modal-input shadow-none"
                placeholder="Enter product description"
              ></textarea>
            </div>
          </div>

          <!-- Product Price input (in Pesos) -->
          <div class="mb-4">
            <label for="addProductPriceInput" class="form-label fw-medium small add-modal-label"> Price </label>
            <div class="input-group">
              <span class="input-group-text add-modal-addon fw-bold">₱</span>
              <input
                id="addProductPriceInput"
                v-model="form.price"
                type="number"
                step="0.01"
                class="form-control add-modal-input shadow-none"
                placeholder="0.00"
              />
            </div>
          </div>

          <!-- Cancel and Create Product buttons -->
          <div class="d-flex justify-content-end gap-2 pt-2">
            <button
              type="button"
              class="btn btn-sm rounded-pill px-4 py-2 fw-medium add-modal-btn-cancel"
              :disabled="form.isSubmitting"
              @click="closeModal"
            >
              Cancel
            </button>
            <button
              type="submit"
              class="btn btn-sm rounded-pill px-4 py-2 fw-semibold add-modal-btn-submit"
              :disabled="!isFormValid || form.isSubmitting"
            >
              <span v-if="form.isSubmitting" class="spinner-border spinner-border-sm me-1" role="status"></span>
              {{ form.isSubmitting ? "Creating..." : "Create Product" }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </Transition>
</template>