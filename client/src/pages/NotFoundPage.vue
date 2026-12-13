<template>
  <!-- Full-height centered container for the error message -->
  <div class="container min-vh-100 pt-5 mt-5 text-center">
    <!-- Large 404 error status number -->
    <h1 class="display-1 fw-bold text-danger">404</h1>

    <!-- Main heading and short explanation -->
    <h2 class="mb-3">Oops! Page Not Found</h2>
    <p class="text-muted mb-4 mx-auto w-75">
      The page you are looking for might have been removed, had its name changed, or is temporarily unavailable.
    </p>

    <!-- Button link to return to the home page -->
    <router-link to="/" class="btn btn-primary px-4 py-2">
      <i class="bi bi-house-door me-2"></i> Back to Home
    </router-link>
  </div>
</template>