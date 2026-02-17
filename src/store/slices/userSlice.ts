import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export type UserRole = "admin" | "partner" | "analyst" | "portfolio-company";

export interface AppUser {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  role: UserRole;
  firmName: string;
}

interface UserState {
  currentUser: AppUser;
  isAuthenticated: boolean;
}

const initialState: UserState = {
  currentUser: {
    id: "user-1",
    name: "D. Finley",
    email: "dfinley@starlineventures.com",
    role: "partner",
    firmName: "Starline Ventures",
  },
  isAuthenticated: true,
};

const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    setCurrentUser(state, action: PayloadAction<AppUser>) {
      state.currentUser = action.payload;
      state.isAuthenticated = true;
    },
    updateUserRole(state, action: PayloadAction<UserRole>) {
      state.currentUser.role = action.payload;
    },
    logout(state) {
      state.isAuthenticated = false;
    },
  },
});

export const { setCurrentUser, updateUserRole, logout } = userSlice.actions;
export default userSlice.reducer;
