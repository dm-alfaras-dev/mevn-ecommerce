<script setup>
// Vue reactivity helper, toast notifications, and API client
import { ref } from "vue";
import { Notyf } from "notyf";
import api from "../api.js";

// Props passed from parent: modal open flag, action ("archive" or "activate"), and target product
const props = defineProps({
  isOpen: {
    type: Boolean,
    required: true,
  },
  actionType: {
    type: String,
    default: null, // "archive" | "activate"
  },
  product: {
    type: Object,
    default: null,
  },
});

// Events sent back to parent when closed or when status changes
const emit = defineEmits(["close", "status-changed"]);

const notyf = new Notyf(); // Shows success or error popup alerts
const isSubmitting = ref(false); // True while the status update request is running

// Close the modal unless a request is currently in progress
const closeModal = () => {
  if (isSubmitting.value) return;
  emit("close");
};

// Archive (disable) or activate the product on the backend
const confirmStatusChange = async () => {
  if (!props.product?._id || !props.actionType || isSubmitting.value) return;

  isSubmitting.value = true;

  try {
    if (props.actionType === "archive") {
      await api.patch(`/products/${props.product._id}/archive`);
      notyf.success("Product archived successfully.");
      emit("status-changed", {
        _id: props.product._id,
        isActive: false, // Mark product as inactive/archived
      });
    } else if (props.actionType === "activate") {
      await api.patch(`/products/${props.product._id}/activate`);
      notyf.success("Product activated successfully.");
      emit("status-changed", {
        _id: props.product._id,
        isActive: true, // Mark product as active
      });
    }

    emit("close");
  } catch (error) {
    // Show server message for validation/conflict errors, or a fallback message
    if (error.response && (error.response.status === 400 || error.response.status === 409)) {
      notyf.error(error.response.data.message);
    } else {
      notyf.error(
        props.actionType === "archive"
          ? "Something went wrong while archiving the product."
          : "Something went wrong while activating the product.",
      );
    }
  } finally {
    isSubmitting.value = false;
  }
};
</script>

<template>
  <!-- Fade animation wrapper for the modal -->
  <Transition name="status-modal-fade">
    <!-- Backdrop; clicking outside (.self) closes the modal -->
    <div v-if="isOpen" class="status-modal-backdrop" role="dialog" aria-modal="true" @click.self="closeModal">
      <div class="status-modal-dialog rounded-4 p-4">
        <!-- Header with status icon and close (X) button -->
        <div class="d-flex align-items-start justify-content-between gap-3 mb-3">
          <div
            class="status-modal-icon"
            :class="actionType === 'archive' ? 'status-modal-icon--danger' : 'status-modal-icon--success'"
          >
            <i class="bi fs-4" :class="actionType === 'archive' ? 'bi-archive-fill' : 'bi-check-circle-fill'"></i>
          </div>

          <button
            type="button"
            class="status-modal-close"
            aria-label="Close modal"
            :disabled="isSubmitting"
            @click="closeModal"
          >
            <i class="bi bi-x-lg"></i>
          </button>
        </div>

        <!-- Confirmation title based on actionType -->
        <h5 class="status-modal-title fw-bold mb-2">
          {{ actionType === "archive" ? "Disable Product Listing?" : "Activate Product Listing?" }}
        </h5>

        <!-- Explanation of what disabling or activating will do -->
        <p class="status-modal-desc small mb-3">
          <template v-if="actionType === 'archive'">
            Are you sure you want to disable
            <strong class="status-modal-text-main">{{ product?.name }}</strong
            >? Customers will no longer see it as available in the storefront until reactivated.
          </template>
          <template v-else>
            Are you sure you want to activate
            <strong class="status-modal-text-main">{{ product?.name }}</strong
            >? This product will become available again in the catalog.
          </template>
        </p>

        <!-- Summary box showing product ID and price -->
        <div v-if="product" class="status-modal-preview rounded-3 p-3 mb-4">
          <div class="d-flex justify-content-between align-items-center small">
            <span class="status-modal-desc">Product ID</span>
            <span class="font-monospace status-modal-text-main">#{{ product._id?.slice(-6) }}</span>
          </div>
          <div class="d-flex justify-content-between align-items-center small mt-2">
            <span class="status-modal-desc">Price</span>
            <span class="fw-bold status-modal-text-main">
              ₱{{ Number(product.price).toLocaleString("en-US", { minimumFractionDigits: 2 }) }}
            </span>
          </div>
        </div>

        <!-- Cancel and confirm action buttons -->
        <div class="d-flex justify-content-end gap-2">
          <button
            type="button"
            class="btn btn-sm rounded-pill px-4 py-2 fw-medium status-modal-btn-cancel"
            :disabled="isSubmitting"
            @click="closeModal"
          >
            Cancel
          </button>
          <button
            type="button"
            class="btn btn-sm rounded-pill px-4 py-2 fw-semibold"
            :class="actionType === 'archive' ? 'status-modal-btn-confirm-danger' : 'status-modal-btn-confirm-success'"
            :disabled="isSubmitting"
            @click="confirmStatusChange"
          >
            <span v-if="isSubmitting" class="spinner-border spinner-border-sm me-1" role="status"></span>
            {{ isSubmitting ? "Saving..." : actionType === "archive" ? "Yes, Disable" : "Yes, Activate" }}
          </button>
        </div>
      </div>
    </div>
  </Transition>
</template>