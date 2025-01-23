import { createRouter, createWebHistory } from "vue-router";
import HomeView from "../views/HomeView.vue";
import LoginCallbackView from "../views/LoginCallbackView.vue";
import CommunityDetailView from "../views/CommunityDetailView.vue";
import { useAuth } from "@/composables/useAuth";
import AddCommunityView from "@/views/AddCommunityView.vue";
import config from "@/config";


const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: "/",
      name: "home",
      component: HomeView,
      meta: { requiresAuth: true }
    },
    {
      path: "/about",
      name: "about",
      component: () => import("../views/AboutView.vue"),
      meta: { requiresAuth: false }
    },
    {
      path: "/login-callback",
      name: "login-callback",
      component: LoginCallbackView,
      meta: { requiresAuth: false }
    },
    {
      path: "/communities/:id",
      name: "community-detail",
      component: CommunityDetailView,
      props: true,
      meta: { requiresAuth: true }
    },
    {
      path: "/add-community",
      name: "add-community",
      component: AddCommunityView,
      meta: { requiresAuth: true }
    },
  ],
});

router.beforeEach((to, from, next) => {
  const auth = useAuth();
  if (to.meta.requiresAuth && !auth.state.authenticated) {
    next('/about');
  } else {
    next();
  }
});

export default router;