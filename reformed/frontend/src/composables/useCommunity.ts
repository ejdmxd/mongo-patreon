import { ref, onMounted, computed } from "vue";
import { useAuth } from "@/composables/useAuth";
import { useRoute } from "vue-router";
import config from "@/config";
import router from "@/router";

export function useCommunity() {
    const route = useRoute();
    const auth = useAuth();

    const community = ref(null);
    const loading = ref(true);
    const error = ref(null);
    const hasAccess = ref(false);
    const showSubscriptionForm = ref(false);
    const showDeletePostDialog = ref(false);
    const showDeleteGroupDialog = ref(false);
    const selectedPostIndex = ref<number>(-1);
    const showModal = ref(false);
    const activeSubscribers = ref([]);
    const months = ref(1);
    const isSubscribing = ref(false);
    const subscriptionError = ref(null);
    const newName = ref("");
    const newDescription = ref("");

    const subscriberCount = computed(() => activeSubscribers.value.length);

    const isAdmin = computed(() => {
        if (!community.value || !auth.state.user) return false;
        return community.value.admins.some((admin) => admin.email === auth.getEmail());
    });

    const onClick = (index: number) => {
        selectedPostIndex.value = index;
        showDeletePostDialog.value = true;
    };

    const onClose = () => {
        showDeletePostDialog.value = false;
        selectedPostIndex.value = -1;
    };

    const subscribe = async () => {
        isSubscribing.value = true;
        subscriptionError.value = null;
        try {
            await auth.authorizedRequest(config.backendUrl + "/subscriptions", {
                method: "POST",
                data: {
                    email: auth.getEmail(),
                    communityId: route.params.id,
                    months: months.value,
                },
            });
            alert("Subscription successful!");
            showSubscriptionForm.value = false;
            await checkAccess();
        } catch (err) {
            subscriptionError.value = "Failed to create subscription.";
        } finally {
            isSubscribing.value = false;
        }
    };

    const deletePost = async () => {
        if (selectedPostIndex.value === -1) return;
        try {
            await auth.authorizedRequest(
                `${config.backendUrl}/communities/${route.params.id}/posts`,
                { method: "DELETE", data: { index: selectedPostIndex.value } }
            );
            community.value.posts.splice(selectedPostIndex.value, 1);
            alert("Post deleted successfully.");
        } catch (err) {
            console.error("Error deleting post:", err);
        } finally {
            showDeletePostDialog.value = false;
        }
    };

    const fetchActiveSubscribers = async () => {
        try {
            const response = await auth.authorizedRequest(
                `${config.backendUrl}/communities/users/${route.params.id}`
            );
            activeSubscribers.value = response;
            showModal.value = true;
        } catch (err) {
            alert("Failed to fetch active subscribers.");
        }
    };

    const deleteGroup = async () => {
        try {
            await auth.authorizedRequest(
                `${config.backendUrl}/communities/${route.params.id}`,
                { method: "DELETE" }
            );
            alert("Group deleted successfully.");
            router.push("/");
        } catch (err) {
            console.error("Error deleting group:", err);
        } finally {
            showDeleteGroupDialog.value = false;
        }
    };

    const updateGroupDetails = async () => {
        try {
            await auth.authorizedRequest(
                `${config.backendUrl}/communities/${route.params.id}/details`,
                { method: "PUT", data: { name: newName.value, description: newDescription.value } }
            );
            alert("Group details updated successfully.");
            const response = await auth.authorizedRequest(
                config.backendUrl + `/communities/${route.params.id}`
            );
            community.value = response;
        } catch (err) {
            console.error("Error updating group details:", err);
        }
    };

    const updateAdminStatus = async (email: string, action: "add" | "remove") => {
        try {
            await auth.authorizedRequest(
                `${config.backendUrl}/communities/${route.params.id}/admins`,
                { method: "PUT", data: { email, action } }
            );
            alert(`User ${action === "add" ? "added as" : "removed from"} admin successfully.`);
            await fetchActiveSubscribers();
        } catch (err) {
            alert("Failed to update admin status.");
        }
    };

    const checkAccess = async () => {
        try {
            if (isAdmin.value) {
                hasAccess.value = true;
                return;
            }
            const response = await auth.authorizedRequest(config.backendUrl + "/check-access", {
                method: "POST",
                data: { email: auth.getEmail(), communityId: route.params.id },
            });
            hasAccess.value = response.hasAccess;
        } catch (err) {
            error.value = "Failed to check access.";
        }
    };

    onMounted(async () => {
        try {
            await checkAccess();
            const response = await auth.authorizedRequest(
                config.backendUrl + `/communities/${route.params.id}`
            );
            community.value = response;
            if (!hasAccess.value) {
                showSubscriptionForm.value = true;
                return;
            }
        } catch (err) {
            error.value = "Failed to load community details.";
        } finally {
            loading.value = false;
        }
    });

    return {
        community,
        loading,
        error,
        hasAccess,
        showSubscriptionForm,
        showDeletePostDialog,
        showDeleteGroupDialog,
        selectedPostIndex,
        showModal,
        activeSubscribers,
        subscriberCount,
        months,
        isSubscribing,
        subscriptionError,
        newName,
        newDescription,
        isAdmin,
        onClick,
        onClose,
        subscribe,
        deletePost,
        fetchActiveSubscribers,
        deleteGroup,
        updateGroupDetails,
        updateAdminStatus,
    };
}