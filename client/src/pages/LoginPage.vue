<script setup>
// Global user store, Vue utilities, notifications, API client, and router
import { useGlobalStore } from "../stores/global";
import { watch, ref, onBeforeMount } from "vue";
import { Notyf } from "notyf";
import api from "../api";
import { useRouter } from "vue-router";

const router = useRouter(); // Used to navigate between pages
const globalStore = useGlobalStore(); // Access global app state
const { getUserDetails, user } = globalStore; // Helper to fetch user profile and current user state
const email = ref(""); // Stores typed email
const password = ref(""); // Stores typed password
const showPassword = ref(false); // Toggles password visibility between text and hidden dots
const isEnabled = ref(false); // Controls whether the Sign In button is active
const notyf = new Notyf(); // Shows toast alerts for success or errors

// Enable Sign In only when both email and password are non-empty
watch([email, password], (currentValue) => {
  if (currentValue.every((input) => input !== "")) {
    isEnabled.value = true;
  } else {
    isEnabled.value = false;
  }
});

// Send admins to /products and regular users to the home page
const redirectByUserRole = () => {
  if (user.isAdmin) {
    router.push({ path: "/products" });
  } else {
    router.push({ path: "/" });
  }
};

// Handle login form submission
async function handleSubmit(e) {
  e.preventDefault(); // Prevent default full-page form reload

  try {
    // Send credentials to backend login endpoint
    let res = await api.post("/users/login", {
      email: email.value,
      password: password.value,
    });

    if (res.data) {
      notyf.success("Login Successful");
      localStorage.setItem("token", res.data.access); // Save auth token locally

      await getUserDetails(res.data.access); // Load user profile and role info

      // Clear form inputs after login
      email.value = "";
      password.value = "";

      redirectByUserRole();
    }
  } catch (e) {
    // Show server error message for invalid credentials/user, or a generic fallback error
    if (e.response?.status === 401 || e.response?.status === 404) {
      notyf.error(e.response.data.error);
    } else {
      notyf.error("Login Failed. Please contact administrator.");
    }
  }
}

// Redirect away from login if the user is already logged in
onBeforeMount(() => {
  if (user.token) {
    redirectByUserRole();
  }
});
</script>

<template>
  <!-- Centered login page wrapper -->
  <div class="login-wrapper d-flex align-items-start justify-content-center pt-5">
    <div class="container py-4">
      <div class="row justify-content-center">
        <div class="col-md-6 col-lg-5">
          <!-- Page header with icon and welcome text -->
          <div class="text-center mb-4">
            <div class="d-inline-flex align-items-center justify-content-center rounded-circle login-icon-badge mb-3">
              <i class="bi bi-shield-lock-fill fs-3"></i>
            </div>
            <h2 class="fw-bold mb-1 login-header-title">Welcome Back</h2>
            <p class="small login-header-subtitle">Sign in to your Shomizon account</p>
          </div>

          <!-- Login form card -->
          <div class="login-form-card rounded-4 p-4 p-sm-5 shadow-sm">
            <form v-on:submit="handleSubmit">
              <!-- Email input field -->
              <div class="mb-4">
                <label for="emailInput" class="form-label fw-medium small login-form-label-text">Email Address</label>
                <div class="input-group">
                  <span class="input-group-text login-custom-addon">
                    <i class="bi bi-envelope"></i>
                  </span>
                  <input
                    type="email"
                    class="form-control login-custom-input shadow-none"
                    id="emailInput"
                    v-model="email"
                    placeholder="name@example.com"
                  />
                </div>
              </div>

              <!-- Password input with show/hide toggle button -->
              <div class="mb-4">
                <label for="passwordInput" class="form-label fw-medium small login-form-label-text">Password</label>
                <div class="input-group">
                  <span class="input-group-text login-custom-addon">
                    <i class="bi bi-lock"></i>
                  </span>
                  <input
                    :type="showPassword ? 'text' : 'password'"
                    class="form-control login-custom-input login-password-input shadow-none"
                    id="passwordInput"
                    v-model="password"
                    placeholder="••••••••"
                  />
                  <!-- Toggle password visibility -->
                  <button
                    type="button"
                    class="btn login-password-toggle shadow-none"
                    @click="showPassword = !showPassword"
                    :aria-label="showPassword ? 'Hide password' : 'Show password'"
                  >
                    <i :class="showPassword ? 'bi bi-eye-slash' : 'bi bi-eye'"></i>
                  </button>
                </div>
              </div>

              <!-- Submit button (enabled only when both fields are filled) -->
              <div class="d-grid mt-4 pt-2">
                <button
                  type="submit"
                  class="btn login-btn-brand py-3 rounded-pill fw-semibold shadow-sm"
                  v-if="isEnabled"
                >
                  Sign In <i class="bi bi-arrow-right ms-1"></i>
                </button>
                <button
                  type="submit"
                  class="btn login-btn-brand-disabled py-3 rounded-pill fw-semibold"
                  disabled
                  v-else
                >
                  Sign In
                </button>
              </div>

              <!-- Link to registration page for new users -->
              <div class="login-footer-divider text-center mt-4 pt-3">
                <p class="small mb-0 login-header-subtitle">
                  Don't have an account?
                  <router-link to="/register" class="login-register-link fw-semibold ms-1">Create one</router-link>
                </p>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>