// src/stores/socketStore.ts
import { ref } from 'vue'
import { useStatusService } from '@/composables/useStatusService'

export const socketStore = {
    statusService: null as ReturnType<typeof useStatusService> | null,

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
    }
}
