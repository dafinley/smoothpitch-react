import { configureStore } from "@reduxjs/toolkit";

import configReducer from "./slices/configSlice";
import dataBindingReducer from "./slices/dataBindingSlice";
import deckReducer from "./slices/deckSlice";
import formReducer from "./slices/formSlice";
import generationReducer from "./slices/generationSlice";
import navigationReducer from "./slices/navigationSlice";
import projectsReducer from "./slices/projectsSlice";
import userReducer from "./slices/userSlice";

export const store = configureStore({
  reducer: {
    navigation: navigationReducer,
    user: userReducer,
    config: configReducer,
    form: formReducer,
    projects: projectsReducer,
    deck: deckReducer,
    generation: generationReducer,
    dataBinding: dataBindingReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
