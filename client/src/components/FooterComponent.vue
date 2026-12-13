<script setup>
// Vue computed helper and global user store
import { computed } from "vue";
import { useGlobalStore } from "../stores/global.js";

const { user } = useGlobalStore(); // Logged-in user info and token
const isLoggedIn = computed(() => !!user.token); // True if the user has a token
const isAdmin = computed(() => isLoggedIn.value && !!user.isAdmin); // True only for logged-in admins
</script>

<template>
  <!-- Minimal footer shown to logged-in admins -->
  <footer v-if="isAdmin" class="footer-admin-panel py-3 border-top">
    <div class="container text-center">
      <!-- Current year dynamically updates copyright notice -->
      <p class="small text-muted mb-0">&copy; {{ new Date().getFullYear() }} Shomizon. All rights reserved.</p>
    </div>
  </footer>

  <!-- Full footer shown to customers and guests -->
  <footer v-else class="footer-custom pt-5 pb-4 border-top">
    <div class="container">
      <div class="row g-4 mb-5">
        <!-- Brand logo, store summary, and social media links -->
        <div class="col-lg-4 col-md-6">
          <router-link
            :to="{ name: 'Home' }"
            class="d-inline-flex align-items-center gap-2 fw-bold fs-4 text-decoration-none footer-brand-text mb-3"
          >
            <i class="bi bi-bag-heart-fill footer-brand-icon"></i>
            <span>Shomizon</span>
          </router-link>
          <p class="small text-muted mb-4 pe-lg-3">
            Your trusted marketplace for quality products. Explore our curated collections with fast shipping and
            exceptional customer service.
          </p>
          <!-- Social icon links -->
          <div class="d-flex align-items-center gap-3">
            <a href="#" class="footer-social-link" aria-label="Facebook"><i class="bi bi-facebook fs-5"></i></a>
            <a href="#" class="footer-social-link" aria-label="Twitter"><i class="bi bi-twitter-x fs-5"></i></a>
            <a href="#" class="footer-social-link" aria-label="Instagram"><i class="bi bi-instagram fs-5"></i></a>
          </div>
        </div>

        <!-- Main page navigation links -->
        <div class="col-lg-2 col-md-6 col-6">
          <h6 class="fw-bold mb-3 footer-heading">Navigation</h6>
          <ul class="list-unstyled footer-links mb-0">
            <li><router-link :to="{ name: 'Home' }">Home</router-link></li>
            <li><router-link :to="{ name: 'Product' }">Products</router-link></li>
            <li><router-link :to="{ name: 'CartPage' }">Shopping Cart</router-link></li>
          </ul>
        </div>

        <!-- Customer help and policy links -->
        <div class="col-lg-3 col-md-6 col-6">
          <h6 class="fw-bold mb-3 footer-heading">Customer Care</h6>
          <ul class="list-unstyled footer-links mb-0">
            <li><a href="#">Help Center</a></li>
            <li><a href="#">Order Tracking</a></li>
            <li><a href="#">Returns & Refunds</a></li>
            <li><a href="#">Shipping Info</a></li>
            <li><a href="#">Terms & Privacy</a></li>
          </ul>
        </div>

        <!-- Newsletter signup form (.prevent stops page reload) -->
        <div class="col-lg-3 col-md-6">
          <h6 class="fw-bold mb-3 footer-heading">Stay Connected</h6>
          <p class="small text-muted mb-3">Subscribe to receive special offers and updates.</p>
          <form @submit.prevent>
            <div class="input-group mb-2">
              <input
                type="email"
                class="form-control footer-newsletter-input shadow-none rounded-start-pill ps-3"
                placeholder="Enter your email"
                aria-label="Your email address"
              />
              <button class="btn footer-btn-brand rounded-end-pill px-3" type="submit">
                <i class="bi bi-send-fill"></i>
              </button>
            </div>
            <span class="small text-muted footer-newsletter-disclaimer"
              >We respect your privacy. Unsubscribe anytime.</span
            >
          </form>
        </div>
      </div>

      <!-- Copyright and supported payment icons -->
      <div class="pt-4 border-top">
        <div class="row align-items-center gy-3">
          <div class="col-md-6 text-center text-md-start">
            <p class="small text-muted mb-0">&copy; {{ new Date().getFullYear() }} Shomizon. All rights reserved.</p>
          </div>
          <div class="col-md-6 text-center text-md-end">
            <div class="d-inline-flex align-items-center gap-3 text-muted fs-4">
              <i class="bi bi-credit-card" title="Credit Card"></i>
              <i class="bi bi-paypal" title="PayPal"></i>
              <i class="bi bi-wallet2" title="Digital Wallet"></i>
            </div>
          </div>
        </div>
      </div>
    </div>
  </footer>
</template>