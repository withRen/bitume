import { createSlice } from '@reduxjs/toolkit';
import { lireStockage } from '../data/stockage';

// Ids des spots garés (favoris), propres à ce navigateur
const garageSlice = createSlice({
  name: 'garage',
  initialState: lireStockage('bitume-garage', []),
  reducers: {
    toggleGarage: (state, action) => {
      const index = state.indexOf(action.payload);
      if (index === -1) {
        state.push(action.payload);
      } else {
        state.splice(index, 1);
      }
    },
    retirerDuGarage: (state, action) => state.filter((id) => id !== action.payload),
  },
});

export const { toggleGarage, retirerDuGarage } = garageSlice.actions;
export default garageSlice.reducer;
