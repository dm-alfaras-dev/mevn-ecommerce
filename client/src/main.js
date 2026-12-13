// Core Vue entry function, UI/notification stylesheets, and custom app styles
import { createApp } from "vue";
import "bootstrap/dist/css/bootstrap.css";
import "bootstrap/dist/js/bootstrap.min.js";
import "bootstrap-icons/font/bootstrap-icons.min.css";
import "notyf/notyf.min.css";
import "./assets/main.css";
import App from "./App.vue";

// State management (Pinia) and client-side routing (Vue Router)
import { createPinia } from "pinia";
import { createRouter, createWebHistory } from "vue-router";

// Page components mapped to application routes
import HomePage from "./pages/HomePage.vue";
import ProductPage from "./pages/ProductPage.vue";
import ViewProductPage from "./pages/ViewProduct.vue";
import CartPage from "./pages/CartPage.vue";
import RegisterPage from "./pages/RegisterPage.vue";
import LoginPage from "./pages/LoginPage.vue";
import LogoutPage from "./pages/LogoutPage.vue";
import ProfilePage from "./pages/ProfilePage.vue";
import OrdersPage from "./pages/OrdersPage.vue";
import NotFoundPage from "./pages/NotFoundPage.vue";

// Configure browser history mode and route definitions
const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: "/",
      name: "Home",
      component: HomePage,
    },
    {
      path: "/products",
      name: "Product",
      component: ProductPage,
    },
    {
      path: "/products/:id", // Dynamic route parameter for a single product's ID
      component: ViewProductPage,
    },
    {
      path: "/cart",
      name: "CartPage",
      component: CartPage,
    },
    {
      path: "/register",
      name: "Register",
      component: RegisterPage,
    },
    {
      path: "/login",
      name: "Login",
      component: LoginPage,
    },
    {
      path: "/profile",
      name: "Profile",
      component: ProfilePage,
    },
    {
      path: "/logout",
      name: "Logout",
      component: LogoutPage,
    },
    {
      path: "/orders",
      name: "Orders",
      component: OrdersPage,
    },
    // Catch-all fallback route for any URL that does not match above
    {
      path: "/:pathMatch(.*)*",
      name: "NotFound",
      component: NotFoundPage,
    },
  ],
  // Restore saved scroll spot on browser back/forward, or scroll to top on new navigation
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) {
      return savedPosition;
    } else {
      return { top: 0 };
    }
  },
});

// Create Vue app instance, register plugins, and mount to the #app DOM element
const app = createApp(App);
const pinia = createPinia();

app.use(pinia);
app.use(router);
app.mount("#app");