import { configureStore } from '@reduxjs/toolkit';
import spotsReducer from './features/spotsSlice';
import garageReducer from './features/garageSlice';
import userReducer from './features/userSlice';
import presenceReducer from './features/presenceSlice';
import { ecrireStockage } from './data/stockage';

export const store = configureStore({
  reducer: {
    spots: spotsReducer,
    garage: garageReducer,
    user: userReducer,
    presence: presenceReducer,
  },
});

// Le garage et le pseudo restent dans le navigateur
store.subscribe(() => {
  const { garage, user } = store.getState();
  ecrireStockage('bitume-garage', garage);
  ecrireStockage('bitume-user', user);
});
