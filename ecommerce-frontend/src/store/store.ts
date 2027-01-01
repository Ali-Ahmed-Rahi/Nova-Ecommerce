import { configureStore } from "@reduxjs/toolkit";
import { api } from "@/services/api";

// The dev-only invariant middlewares read `Date.now()` on every dispatch, which
// Next's cacheComponents prerender rejects inside Client Components. They are
// not useful while rendering on the server, so skip them there.
const devChecksDisabled =
  process.env.NODE_ENV !== "production" && typeof window === "undefined";

export const store = configureStore({
  reducer: {
    [api.reducerPath]: api.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      immutableCheck: !devChecksDisabled,
      serializableCheck: !devChecksDisabled,
    }).concat(api.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
