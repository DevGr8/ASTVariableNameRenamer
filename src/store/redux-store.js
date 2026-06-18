import { configureStore } from '@reduxjs/toolkit';
import astReducer from './ast-slice';

export const store = configureStore({
  reducer: {
    ast: astReducer,
  },
});
