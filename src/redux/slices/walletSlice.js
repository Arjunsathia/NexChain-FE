import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { getData, postForm } from "@/api/axiosConfig";

// The logged-in user's id comes from the session in the store
const getUserId = (getState) => getState().user?.user?.id;

export const refreshBalance = createAsyncThunk(
  "wallet/refreshBalance",
  async (_, { getState, rejectWithValue }) => {
    const userId = getUserId(getState);
    if (!userId) return rejectWithValue("No user ID");

    try {
      const response = await getData(`/purchases/balance/${userId}`);
      if (response.success) {
        return { balance: response.virtualBalance, reserved: Number(response.reservedBalance) || 0 };
      } else {
        return rejectWithValue(response.error);
      }
    } catch (error) {
      return rejectWithValue(error.message);
    }
  },
);

export const resetBalance = createAsyncThunk(
  "wallet/resetBalance",
  async (_, { getState, rejectWithValue }) => {
    const userId = getUserId(getState);
    if (!userId) return rejectWithValue("No user ID");

    try {
      const res = await postForm("/purchases/reset-balance", {
        user_id: userId,
      });
      if (res.success) {
        return res.newBalance;
      } else {
        return rejectWithValue(res.error);
      }
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || error.message);
    }
  },
);

const walletSlice = createSlice({
  name: "wallet",
  initialState: {
    balance: 10000,
    // Cash held by open buy orders: not spendable, but still part of equity
    reserved: 0,
    loading: false,
    error: null,
  },
  reducers: {
    setBalance: (state, action) => {
      state.balance = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder

      .addCase(refreshBalance.pending, () => {
        // Only show loading if we really don't have a balance yet (optional, or just remove loading for refreshes)
        // state.loading = true; 
      })
      .addCase(refreshBalance.fulfilled, (state, action) => {
        state.loading = false;
        state.balance = action.payload.balance;
        state.reserved = action.payload.reserved;
      })
      .addCase(refreshBalance.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      .addCase(resetBalance.pending, (state) => {
        state.loading = true;
      })
      .addCase(resetBalance.fulfilled, (state, action) => {
        state.loading = false;
        state.balance = action.payload;
        state.reserved = 0; // a reset cancels every open order
      })
      .addCase(resetBalance.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // Handle immediate balance updates from portfolio actions
      .addCase('portfolio/addPurchase/fulfilled', (state, action) => {
        if (action.payload.newBalance !== undefined) {
          state.balance = action.payload.newBalance;
        }
      })
      .addCase('portfolio/sellCoins/fulfilled', (state, action) => {
        if (action.payload.newBalance !== undefined) {
          state.balance = action.payload.newBalance;
        }
      });
  },
});

export const { setBalance } = walletSlice.actions;
export default walletSlice.reducer;
