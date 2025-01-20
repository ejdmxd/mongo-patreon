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
    },
    {
      path: "/add-community",
      name: "add-community",
      component: AddCommunityView,
    },
  ],
});

export default router;
