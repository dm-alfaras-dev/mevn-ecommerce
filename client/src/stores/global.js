import { defineStore } from "pinia";
import { reactive } from "vue";
import api from "../api";

// Global store managing authenticated user state and profile details
export const useGlobalStore = defineStore("global", () => {
  // Reactive user session object initialized with any persisted token
  let user = reactive({
    token: localStorage.getItem("token"),
    email: null,
    isAdmin: null,
  });

  // Fetches current user details when a token is provided, or clears user state when missing
  async function getUserDetails(token) {
    if (!token) {
      user.token = null;
      user.email = null;
      user.isAdmin = null;

      return;
    }

    // Request user profile details from the API and sync store state
    let { data } = await api.get("/users/details");
    user.token = token;
    user.email = data.details.email;
    user.isAdmin = Boolean(data.details.isAdmin);
  }

  return {
    user,
    getUserDetails,
  };
});
