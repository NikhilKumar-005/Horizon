import { create } from 'zustand';

export interface ConfirmOptions {
  title: string;
  consequence: string;
  detail?: string;
  confirmLabel: string;
  cancelLabel?: string;
  holdToConfirm?: boolean;
  holdDurationMs?: number;
  tone?: 'ember' | 'danger' | 'teal';
}

interface ConfirmStoreState {
  open: boolean;
  options: ConfirmOptions | null;
  _resolver: ((confirmed: boolean) => void) | null;
  requestConfirm: (options: ConfirmOptions) => Promise<boolean>;
  resolveConfirm: (confirmed: boolean) => void;
}

export const useConfirmStore = create<ConfirmStoreState>((set, get) => ({
  open: false,
  options: null,
  _resolver: null,

  requestConfirm: (options) => {
    const prev = get()._resolver;
    if (prev) prev(false);

    return new Promise<boolean>((resolve) => {
      set({
        open: true,
        options: {
          cancelLabel: 'Cancel',
          holdDurationMs: 1200,
          tone: 'ember',
          ...options,
        },
        _resolver: resolve,
      });
    });
  },

  resolveConfirm: (confirmed) => {
    const resolver = get()._resolver;
    set({ open: false, options: null, _resolver: null });
    if (resolver) resolver(confirmed);
  },
}));

export function requestConfirm(options: ConfirmOptions): Promise<boolean> {
  return useConfirmStore.getState().requestConfirm(options);
}
