import { createSlice } from '@reduxjs/toolkit';

export interface PrivacyState {
  privacyMode: boolean;
  hideTransactionAmounts: boolean;
}

const STORAGE_KEY = 'ft_privacy';

const defaultState: PrivacyState = {
  privacyMode: true,
  hideTransactionAmounts: false,
};

// Privacy toggles are a per-device preference, so they live in localStorage
// and survive reloads and logout.
export const readPrivacy = (): PrivacyState => {
  if (typeof window === 'undefined') return defaultState;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState;
    const parsed = JSON.parse(raw) as Partial<PrivacyState>;
    return {
      privacyMode: typeof parsed.privacyMode === 'boolean' ? parsed.privacyMode : defaultState.privacyMode,
      hideTransactionAmounts: typeof parsed.hideTransactionAmounts === 'boolean'
        ? parsed.hideTransactionAmounts
        : defaultState.hideTransactionAmounts,
    };
  } catch {
    return defaultState;
  }
};

export const savePrivacy = (state: PrivacyState) => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage unavailable (private mode, quota) — keep the in-memory value.
  }
};

const initialState: PrivacyState = defaultState;

const privacySlice = createSlice({
  name: 'privacy',
  initialState,
  reducers: {
    togglePrivacyMode(state) {
      state.privacyMode = !state.privacyMode;
    },
    setPrivacyMode(state, action) {
      state.privacyMode = action.payload;
    },
    toggleHideTransactionAmounts(state) {
      state.hideTransactionAmounts = !state.hideTransactionAmounts;
    },
    setHideTransactionAmounts(state, action) {
      state.hideTransactionAmounts = action.payload;
    },
  },
});

export const {
  togglePrivacyMode,
  setPrivacyMode,
  toggleHideTransactionAmounts,
  setHideTransactionAmounts,
} = privacySlice.actions;
export default privacySlice.reducer;
