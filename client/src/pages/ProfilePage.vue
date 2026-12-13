<script setup>
// Vue utilities, toast notifications, API client, router, and global user store
import { ref, reactive, computed, onBeforeMount } from "vue";
import { Notyf } from "notyf";
import "notyf/notyf.min.css";
import api from "../api.js";
import { useRouter } from "vue-router";
import { useGlobalStore } from "../stores/global";

const router = useRouter(); // Used to redirect pages
const { user } = useGlobalStore(); // Logged-in user token and info
const notyf = new Notyf(); // Shows toast alerts for success or errors

const profile = ref(null); // Stores fetched user profile details
const isLoading = ref(true); // True while profile details are loading
const isUpdatingPassword = ref(false); // True while password update request is running
const showNewPassword = ref(false); // Toggles New Password visibility
const showConfirmPassword = ref(false); // Toggles Confirm Password visibility

// Holds values typed into the password change form
const passwordForm = reactive({
  newPassword: "",
  confirmPassword: "",
});

// Combine firstName and lastName into a single string
const fullName = computed(() => {
  if (!profile.value) return "";
  return [profile.value.firstName, profile.value.lastName].filter(Boolean).join(" ");
});

// Create 1-2 uppercase initials for the avatar badge (falls back to email or "U")
const initials = computed(() => {
  const source = fullName.value || profile.value?.email || "U";
  return source
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");
});

// True when Confirm Password has text that doesn't match New Password
const passwordMismatch = computed(() => {
  return passwordForm.confirmPassword.length > 0 && passwordForm.newPassword !== passwordForm.confirmPassword;
});

// Redirect if logged out, otherwise fetch profile details before the page renders
onBeforeMount(async () => {
  if (!user.token) {
    router.push({ path: "/login" });
    return;
  }

  try {
    // Matches backend: res.status(200).send({ details: user })
    const { data } = await api.get("/users/details");
    profile.value = data.details || null;
  } catch (error) {
    if (error.response && error.response.status === 404) {
      profile.value = null;
      notyf.error(error.response.data?.error || "User not found.");
    } else {
      notyf.error("Failed to fetch profile. Please try again.");
    }
  } finally {
    isLoading.value = false; // Hide loading skeleton
  }
});

// Validate inputs and send the new password to the server
const updatePassword = async () => {
  if (!passwordForm.newPassword || passwordForm.newPassword.length < 8) {
    notyf.error("Password must be at least 8 characters long.");
    return;
  }

  if (passwordForm.newPassword !== passwordForm.confirmPassword) {
    notyf.error("Passwords do not match.");
    return;
  }

  isUpdatingPassword.value = true;

  try {
    const { data } = await api.patch("/users/update-password", {
      newPassword: passwordForm.newPassword,
    });

    // Notify user and reset the password form
    notyf.success(data.message);
    passwordForm.newPassword = "";
    passwordForm.confirmPassword = "";
    showNewPassword.value = false;
    showConfirmPassword.value = false;
  } catch (error) {
    if (error.response && (error.response.status === 400 || error.response.status === 404)) {
      notyf.error(error.response.data?.error || error.response.data?.message || "Unable to update password.");
    } else {
      notyf.error("Something went wrong while updating the password.");
    }
  } finally {
    isUpdatingPassword.value = false;
  }
};
</script>

<template>
  <main class="profile-page">
    <!-- Top Card: User Profile Details -->
    <section class="profile-card" aria-labelledby="profile-heading">
      <!-- Avatar initials and page title -->
      <div class="profile-card-top">
        <div class="profile-avatar" aria-hidden="true">{{ initials }}</div>
        <div class="profile-identity">
          <h1 id="profile-heading">My Profile</h1>
          <p class="profile-subtitle">Manage your personal contact information</p>
        </div>
      </div>

      <!-- Loading placeholder boxes while fetching profile data -->
      <div v-if="isLoading" class="profile-skeleton-grid" aria-live="polite" aria-busy="true">
        <div class="profile-skeleton-box"></div>
        <div class="profile-skeleton-box"></div>
        <div class="profile-skeleton-box profile-skeleton-full"></div>
      </div>

      <!-- Display user's name, email, and mobile number once loaded -->
      <dl v-else-if="profile && (fullName || profile.email || profile.mobileNo)" class="profile-details-grid">
        <div v-if="fullName" class="profile-detail-item profile-detail-full">
          <dt>Full Name</dt>
          <dd>{{ fullName }}</dd>
        </div>

        <div v-if="profile.email" class="profile-detail-item">
          <dt>Email Address</dt>
          <dd>{{ profile.email }}</dd>
        </div>

        <div v-if="profile.mobileNo" class="profile-detail-item">
          <dt>Mobile Number</dt>
          <dd>{{ profile.mobileNo }}</dd>
        </div>
      </dl>

      <!-- Fallback message if no profile info exists -->
      <div v-else class="profile-empty-state">
        <p class="profile-status">No profile details available.</p>
      </div>
    </section>

    <!-- Bottom Card: Change Password Form -->
    <section class="profile-card profile-security-card" aria-labelledby="security-heading">
      <div class="profile-section-header">
        <h2 id="security-heading">Update Password</h2>
        <p class="profile-subtitle">Choose a strong password with at least 8 characters.</p>
      </div>

      <!-- Password update form (.prevent stops normal page reload) -->
      <form @submit.prevent="updatePassword" class="profile-password-form" novalidate>
        <div class="profile-form-grid">
          <!-- New Password input with eye toggle -->
          <div class="profile-field">
            <label for="newPassword">New Password</label>
            <div class="profile-input-wrapper">
              <input
                id="newPassword"
                v-model="passwordForm.newPassword"
                :type="showNewPassword ? 'text' : 'password'"
                minlength="8"
                autocomplete="new-password"
                placeholder="At least 8 characters"
                required
              />
              <button
                type="button"
                class="profile-password-toggle"
                @click="showNewPassword = !showNewPassword"
                :aria-label="showNewPassword ? 'Hide new password' : 'Show new password'"
                :aria-pressed="showNewPassword"
              >
                <i :class="showNewPassword ? 'bi bi-eye-slash' : 'bi bi-eye'" aria-hidden="true"></i>
              </button>
            </div>
          </div>

          <!-- Confirm Password input with eye toggle and mismatch warning -->
          <div class="profile-field">
            <label for="confirmPassword">Confirm New Password</label>
            <div class="profile-input-wrapper">
              <input
                id="confirmPassword"
                v-model="passwordForm.confirmPassword"
                :type="showConfirmPassword ? 'text' : 'password'"
                minlength="8"
                autocomplete="new-password"
                placeholder="Re-enter new password"
                :class="{ 'profile-input-error': passwordMismatch }"
                required
              />
              <button
                type="button"
                class="profile-password-toggle"
                @click="showConfirmPassword = !showConfirmPassword"
                :aria-label="showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'"
                :aria-pressed="showConfirmPassword"
              >
                <i :class="showConfirmPassword ? 'bi bi-eye-slash' : 'bi bi-eye'" aria-hidden="true"></i>
              </button>
            </div>
            <!-- Show warning text if passwords don't match -->
            <span v-if="passwordMismatch" class="profile-field-error"> Passwords do not match. </span>
          </div>
        </div>

        <!-- Submit button (disabled while request is in progress) -->
        <div class="profile-form-actions">
          <button type="submit" class="profile-btn-primary" :disabled="isUpdatingPassword">
            {{ isUpdatingPassword ? "Updating Password..." : "Update Password" }}
          </button>
        </div>
      </form>
    </section>
  </main>
</template>