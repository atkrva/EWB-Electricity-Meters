import { createSlice } from '@reduxjs/toolkit'

export interface UserState {
  currentUser: {
    email?: string;
    fname?: string;
    lname?: string;
    Payment?: number;
    electricalCapacity?: number;
  };
  error: string;
  loading: boolean;
}

const initialState: UserState = {
  currentUser: {},
  error: "",
  loading: false
}

export const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    signInStart: (state) => {
        state.loading = true
    },
    signInSuccess: (state, action) => {
        state.currentUser = action.payload
        state.loading = false
        state.error = ""
    },
    signInFailure: (state, action) => {
        state.error = action.payload
        state.loading = false
    },
    signOut: (state) => {
      state.currentUser = {};
      
      
    }
  },
})

// Action creators are generated for each case reducer function
export const { signInStart, signInSuccess, signInFailure, signOut} = userSlice.actions

export default userSlice.reducer