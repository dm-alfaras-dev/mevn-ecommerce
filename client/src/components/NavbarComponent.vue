<script setup>
// Vue computed helper and global user store
import { computed } from "vue";
import { useGlobalStore } from "../stores/global.js";

const { user } = useGlobalStore(); // Logged-in user info and token
const isLoggedIn = computed(() => !!user.token); // True when user has an auth token
const isAdmin = computed(() => isLoggedIn.value && !!user.isAdmin); // True only for logged-in admins
</script>

<template>
  <!-- Sticky top navigation bar -->
  <nav class="navbar navbar-expand-lg sticky-top navbar-shell shadow-sm py-3">
    <div class="container flex-wrap flex-lg-nowrap align-items-center">
      <!-- Mobile & Tablet Header (shown below lg screens): Hamburger | Brand | Account Icon -->
      <div class="d-flex d-lg-none align-items-center justify-content-between w-100 navbar-mobile-bar">
        <!-- Button to open/close mobile menu links -->
        <button
          class="navbar-toggler border-0 shadow-none px-2"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarNavAltMarkup"
          aria-controls="navbarNavAltMarkup"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span class="navbar-toggler-icon"></span>
        </button>

        <!-- Center brand link (goes to Product list for admins, Home for others) -->
        <router-link
          :to="{ name: isAdmin ? 'Product' : 'Home' }"
          class="navbar-brand fw-bold fs-4 d-flex align-items-center gap-2 navbar-brand-text navbar-brand-mobile m-0"
        >
          <i class="bi bi-bag-heart-fill navbar-brand-icon"></i>
          <span>{{ isAdmin ? "Admin Panel" : "Shomizon" }}</span>
        </router-link>

        <!-- Mobile account dropdown menu when logged in -->
        <div v-if="isLoggedIn" class="nav-item dropdown navbar-mobile-account">
          <button
            class="btn navbar-btn-account-icon d-inline-flex align-items-center justify-content-center rounded-circle p-0"
            type="button"
            id="userMenuDropdownMobile"
            data-bs-toggle="dropdown"
            aria-expanded="false"
            aria-label="Account menu"
          >
            <i class="bi bi-person-circle fs-4"></i>
          </button>

          <ul
            class="dropdown-menu dropdown-menu-end navbar-dropdown shadow-sm mt-2 p-2"
            aria-labelledby="userMenuDropdownMobile"
          >
            <li>
              <router-link
                :to="{ name: 'Profile' }"
                class="dropdown-item navbar-dropdown-item rounded-2 py-2 fw-medium"
              >
                <i class="bi bi-person me-2"></i> Profile
              </router-link>
            </li>
            <!-- Hide Orders link in dropdown for admins (they have Orders List in the main nav) -->
            <li v-if="!isAdmin">
              <router-link :to="{ name: 'Orders' }" class="dropdown-item navbar-dropdown-item rounded-2 py-2 fw-medium">
                <i class="bi bi-file-text me-2"></i> Orders
              </router-link>
            </li>
            <li><hr class="dropdown-divider my-1 navbar-dropdown-divider" /></li>
            <li>
              <router-link
                :to="{ name: 'Logout' }"
                class="dropdown-item navbar-dropdown-item navbar-dropdown-logout rounded-2 py-2 fw-semibold"
              >
                <i class="bi bi-box-arrow-right me-2"></i> Logout
              </router-link>
            </li>
          </ul>
        </div>
        <!-- Empty spacer to keep the brand centered when logged out -->
        <div v-else class="navbar-mobile-spacer"></div>
      </div>

      <!-- Desktop Brand Logo (shown on lg screens and up) -->
      <router-link
        :to="{ name: isAdmin ? 'Product' : 'Home' }"
        class="navbar-brand d-none d-lg-flex fw-bold fs-4 align-items-center gap-2 navbar-brand-text me-3"
      >
        <i class="bi bi-bag-heart-fill navbar-brand-icon"></i>
        <span>{{ isAdmin ? "Admin Panel" : "Shomizon" }}</span>
      </router-link>

      <!-- Collapsible Navigation Links & Auth Buttons -->
      <div class="collapse navbar-collapse w-100 w-lg-auto" id="navbarNavAltMarkup">
        <!-- Center navigation links -->
        <div class="navbar-nav mx-lg-auto align-items-lg-center gap-lg-2 mt-2 mt-lg-0">
          <!-- Customer / Guest navigation links -->
          <router-link
            v-if="!user.isAdmin"
            :to="{ name: 'Home' }"
            class="nav-link navbar-link fs-5"
            active-class="active"
          >
            <i class="bi bi-house-door me-1"></i> Home
          </router-link>

          <router-link
            v-if="!user.isAdmin"
            :to="{ name: 'Product' }"
            class="nav-link navbar-link fs-5"
            active-class="active"
          >
            <i class="bi bi-grid me-1"></i> Products
          </router-link>

          <router-link
            v-if="!user.isAdmin"
            :to="{ name: 'CartPage' }"
            class="nav-link navbar-link fs-5"
            active-class="active"
          >
            <i class="bi bi-cart3 me-1"></i> Cart
          </router-link>

          <!-- Admin-only navigation links -->
          <template v-if="isLoggedIn && user.isAdmin">
            <router-link :to="{ name: 'Product' }" class="nav-link navbar-link fs-5" active-class="active">
              <i class="bi bi-speedometer2 me-1"></i> Product List
            </router-link>

            <router-link :to="{ name: 'Orders' }" class="nav-link navbar-link fs-5" active-class="active">
              <i class="bi bi-file-text me-1"></i> Orders List
            </router-link>
          </template>
        </div>

        <!-- Right-side Login/Register buttons or Desktop Account dropdown -->
        <div class="d-flex align-items-center justify-content-lg-end gap-2 mt-3 mt-lg-0">
          <!-- Show Login & Register buttons when logged out -->
          <template v-if="!isLoggedIn">
            <router-link :to="{ name: 'Login' }" class="btn navbar-btn-outline px-4 py-2 rounded-pill fs-6 fw-semibold">
              <i class="bi bi-box-arrow-in-right me-1"></i> Login
            </router-link>
            <router-link
              :to="{ name: 'Register' }"
              class="btn navbar-btn-brand px-4 py-2 rounded-pill fs-6 fw-semibold"
            >
              <i class="bi bi-person-plus me-1"></i> Register
            </router-link>
          </template>

          <!-- Show Account dropdown icon on desktop when logged in -->
          <template v-else>
            <div class="nav-item dropdown d-none d-lg-block">
              <button
                class="btn navbar-btn-account-icon d-inline-flex align-items-center justify-content-center rounded-circle p-0"
                type="button"
                id="userMenuDropdownDesktop"
                data-bs-toggle="dropdown"
                aria-expanded="false"
                aria-label="Account menu"
              >
                <i class="bi bi-person-circle fs-4"></i>
              </button>

              <ul
                class="dropdown-menu dropdown-menu-end navbar-dropdown shadow-sm mt-2 p-2"
                aria-labelledby="userMenuDropdownDesktop"
              >
                <li>
                  <router-link
                    :to="{ name: 'Profile' }"
                    class="dropdown-item navbar-dropdown-item rounded-2 py-2 fw-medium"
                  >
                    <i class="bi bi-person me-2"></i> Profile
                  </router-link>
                </li>
                <!-- Hide Orders item for admins -->
                <li v-if="!isAdmin">
                  <router-link
                    :to="{ name: 'Orders' }"
                    class="dropdown-item navbar-dropdown-item rounded-2 py-2 fw-medium"
                  >
                    <i class="bi bi-file-text me-2"></i> Orders
                  </router-link>
                </li>
                <li><hr class="dropdown-divider my-1 navbar-dropdown-divider" /></li>
                <li>
                  <router-link
                    :to="{ name: 'Logout' }"
                    class="dropdown-item navbar-dropdown-item navbar-dropdown-logout rounded-2 py-2 fw-semibold"
                  >
                    <i class="bi bi-box-arrow-right me-2"></i> Logout
                  </router-link>
                </li>
              </ul>
            </div>
          </template>
        </div>
      </div>
    </div>
  </nav>
</template>