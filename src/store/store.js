
import { configureStore } from "@reduxjs/toolkit";
import routeReducer from "./routeSlice.js";

export const store = configureStore({
  reducer: {
    routes: routeReducer
  }
});
