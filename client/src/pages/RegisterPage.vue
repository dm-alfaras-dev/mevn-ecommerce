<script setup>
// Vue utilities, notifications, router, global store, and API client
import { watch, ref, onBeforeMount } from "vue";
import { Notyf } from "notyf";
import { useRouter } from "vue-router";
import { useGlobalStore } from "../stores/global.js";
import api from "../api.js";

// Form input state variables
const firstName = ref("");
const lastName = ref("");
const mobileNum = ref("");
const email = ref("");
const password = ref("");
const confirmPass = ref("");

// Toggle visibility for password and confirm password fields
const showPassword = ref(false);
const showConfirmPass = ref(false);

const isEnabled = ref(false); // Controls whether the Create Account button is active
const notyf = new Notyf(); // Shows toast alerts for success or error messages
const router = useRouter(); // Used to navigate between pages
const { user } = useGlobalStore(); // Logged-in user state

// Enable submit button only when all fields are filled AND passwords match
watch([email, password, confirmPass, firstName, lastName, mobileNum], (currentValue) => {
  if (currentValue.every((input) => input !== "") && currentValue[1] === currentValue[2]) {
    isEnabled.value = true;
  } else {
    isEnabled.value = false;
  }
});

// Send registration data to the backend when the form is submitted
async function handleSubmit(e) {
  e.preventDefault(); // Stop default page refresh
  try {
    let response = await api.post("/users/register", {
      firstName: firstName.value,
      lastName: lastName.value,
      email: email.value,
      mobileNo: mobileNum.value,
      password: password.value,
    });

    // Clear all inputs and redirect to login after successful registration
    if (response.status === 201) {
      notyf.success(response.data.message);
      firstName.value = "";
      lastName.value = "";
      mobileNum.value = "";
      email.value = "";
      password.value = "";
      confirmPass.value = "";
      router.push({ path: "/login" });
    }
  } catch (e) {
    // Show validation error from server (400) or a generic fallback message
    if (e.response?.status === 400) {
      notyf.error(e.response.data.error);
    } else {
      notyf.error("Registration Failed. Please contact administrator.");
    }
  }
}

// Redirect to home page if the user is already logged in
onBeforeMount(() => {
  if (user.token) {
    router.push({ path: "/" });
  }
});
</script>

<template>
  <!-- Centered registration page layout -->
  <div class="register-wrapper d-flex align-items-start justify-content-center pt-5">
    <div class="container py-4">
      <div class="row justify-content-center">
        <div class="col-md-7 col-lg-6">
          <!-- Page header with icon and title -->
          <div class="text-center mb-4">
            <div
              class="d-inline-flex align-items-center justify-content-center rounded-circle register-icon-badge mb-3"
            >
              <i class="bi bi-person-plus-fill fs-3"></i>
            </div>
            <h2 class="fw-bold mb-1 register-header-title">Create an Account</h2>
            <p class="small register-header-subtitle">Join Shomizon today to start shopping</p>
          </div>

          <!-- Registration form card -->
          <div class="register-form-card rounded-4 p-4 p-sm-5 shadow-sm">
            <form v-on:submit="handleSubmit">
              <!-- First Name and Last Name side by side -->
              <div class="row g-3 mb-3">
                <div class="col-sm-6">
                  <label for="fName" class="form-label fw-medium small register-form-label-text">First Name</label>
                  <div class="input-group">
                    <span class="input-group-text register-custom-addon">
                      <i class="bi bi-person"></i>
                    </span>
                    <input
                      type="text"
                      class="form-control register-custom-input shadow-none"
                      id="fName"
                      v-model="firstName"
                      placeholder="John"
                    />
                  </div>
                </div>
                <div class="col-sm-6">
                  <label for="lName" class="form-label fw-medium small register-form-label-text">Last Name</label>
                  <div class="input-group">
                    <span class="input-group-text register-custom-addon">
                      <i class="bi bi-person"></i>
                    </span>
                    <input
                      type="text"
                      class="form-control register-custom-input shadow-none"
                      id="lName"
                      v-model="lastName"
                      placeholder="Doe"
                    />
                  </div>
                </div>
              </div>

              <!-- Mobile Number input -->
              <div class="mb-3">
                <label for="mobile" class="form-label fw-medium small register-form-label-text">Mobile Number</label>
                <div class="input-group">
                  <span class="input-group-text register-custom-addon">
                    <i class="bi bi-telephone"></i>
                  </span>
                  <input
                    type="text"
                    class="form-control register-custom-input shadow-none"
                    id="mobile"
                    v-model="mobileNum"
                    placeholder="09123456789"
                  />
                </div>
              </div>

              <!-- Email Address input -->
              <div class="mb-3">
                <label for="emailInput" class="form-label fw-medium small register-form-label-text"
                  >Email Address</label
                >
                <div class="input-group">
                  <span class="input-group-text register-custom-addon">
                    <i class="bi bi-envelope"></i>
                  </span>
                  <input
                    type="email"
                    class="form-control register-custom-input shadow-none"
                    id="emailInput"
                    v-model="email"
                    placeholder="name@example.com"
                  />
                </div>
              </div>

              <!-- Password input with show/hide eye button -->
              <div class="mb-3">
                <label for="passwordInput" class="form-label fw-medium small register-form-label-text">Password</label>
                <div class="input-group">
                  <span class="input-group-text register-custom-addon">
                    <i class="bi bi-lock"></i>
                  </span>
                  <input
                    :type="showPassword ? 'text' : 'password'"
                    class="form-control register-custom-input register-password-input shadow-none"
                    id="passwordInput"
                    v-model="password"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    class="btn register-password-toggle shadow-none"
                    @click="showPassword = !showPassword"
                    :aria-label="showPassword ? 'Hide password' : 'Show password'"
                  >
                    <i :class="showPassword ? 'bi bi-eye-slash' : 'bi bi-eye'"></i>
                  </button>
                </div>
              </div>

              <!-- Confirm Password input with show/hide eye button -->
              <div class="mb-4">
                <label for="cpasswordInput" class="form-label fw-medium small register-form-label-text"
                  >Confirm Password</label
                >
                <div class="input-group">
                  <span class="input-group-text register-custom-addon">
                    <i class="bi bi-shield-check"></i>
                  </span>
                  <input
                    :type="showConfirmPass ? 'text' : 'password'"
                    class="form-control register-custom-input register-password-input shadow-none"
                    id="cpasswordInput"
                    v-model="confirmPass"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    class="btn register-password-toggle shadow-none"
                    @click="showConfirmPass = !showConfirmPass"
                    :aria-label="showConfirmPass ? 'Hide confirm password' : 'Show confirm password'"
                  >
                    <i :class="showConfirmPass ? 'bi bi-eye-slash' : 'bi bi-eye'"></i>
                  </button>
                </div>
              </div>

              <!-- Submit button (active only when all fields are filled and passwords match) -->
              <div class="d-grid mt-4 pt-2">
                <button
                  type="submit"
                  class="btn register-btn-brand py-3 rounded-pill fw-semibold shadow-sm"
                  v-if="isEnabled"
                >
                  Create Account <i class="bi bi-arrow-right ms-1"></i>
                </button>
                <button
                  type="submit"
                  class="btn register-btn-brand-disabled py-3 rounded-pill fw-semibold"
                  disabled
                  v-else
                >
                  Create Account
                </button>
              </div>

              <!-- Link to login page for existing users -->
              <div class="register-footer-divider text-center mt-4 pt-3">
                <p class="small mb-0 register-header-subtitle">
                  Already have an account?
                  <router-link to="/login" class="register-login-link fw-semibold ms-1">Log in</router-link>
                </p>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>