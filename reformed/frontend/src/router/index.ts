import { createRouter, createWebHistory } from "vue-router";
import HomeView from "../views/HomeView.vue";
import LoginCallbackView from "../views/LoginCallbackView.vue";
import CommunityDetailView from "../views/CommunityDetailView.vue";
import { useAuth } from "@/composables/useAuth";

const authGuard = (to, from, next) => {
  const auth = useAuth();
  if (!auth.state.authenticated) {
    return next({ name: "home" }); // Redirect to home if not authenticated
  }
  next(); // Allow access if authenticated
};

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: "/",
      name: "home",
      component: HomeView,
    },
    {
      path: "/about",
      name: "about",
      component: () => import("../views/AboutView.vue"),
    },
    {
      path: "/login-callback",
      name: "login-callback",
      component: LoginCallbackView,
    },
    {
      path: "/communities/:id",
      name: "community-detail",
      component: CommunityDetailView,
      props: true,
      beforeEnter: authGuard, // Ensure only authenticated users can access
    },
  ],
});

export default router;
