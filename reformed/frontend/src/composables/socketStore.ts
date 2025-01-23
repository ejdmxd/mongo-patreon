// src/stores/socketStore.ts
import { ref } from 'vue'
import { useStatusService } from '@/composables/useStatusService'

export const socketStore = {
    statusService: null as ReturnType<typeof useStatusService> | null,
    notifications: ref<Array<{author: string, message: string}>>([]),
    subscribedCommunities: new Set<string>(),

    init() {
        if (!this.statusService) {
            this.statusService = useStatusService()
            return this.statusService.init()
        }
        return Promise.resolve()
    },

    getService() {
        if (!this.statusService) {
            throw new Error('Socket service not initialized')
        }
        return this.statusService
    },

    handleNewPost(post: { author: string, message: string }) {
        console.log('Received new community post:', post);
        this.notifications.value.unshift({
            author: post.author,
            message: post.message
        });
    },

    subscribeToCommunity(communityId: string) {
        if (!this.subscribedCommunities.has(communityId)) {
            console.log('Subscribing to community:', communityId);
            this.getService().subscribeToCommunity(communityId,
                (post) => this.handleNewPost(post)
            );
            this.subscribedCommunities.add(communityId);
        } else {
            console.log('Already subscribed to community:', communityId);
        }
    }
}
