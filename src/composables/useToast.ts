import { ref } from 'vue';

export type ToastType = 'success' | 'error' | 'info';

export interface ToastItem {
    id: number;
    message: string;
    type: ToastType;
}

const toasts = ref<ToastItem[]>([]);
let nextId = 1;

export function useToast() {
    function remove(id: number) {
        toasts.value = toasts.value.filter((t) => t.id !== id);
    }

    function show(message: string, type: ToastType = 'info', duration = 3000) {
        const id = nextId++;
        toasts.value.push({id , message, type});

        if (duration > 0) {
            setTimeout(() => remove(id), duration);
        }
    }
    return {
        toasts,
        remove,
        success: (msg: string) => show(msg, 'success'),
        error: (msg: string) => show(msg, 'error', 4000),
        info: (msg: string) => show(msg, 'info')
    };
}