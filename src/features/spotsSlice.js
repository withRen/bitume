import { createSlice } from '@reduxjs/toolkit';
import { seedSpots } from '../data/seedSpots';

// Liste des spots. Le serveur Socket.io fait foi : il envoie la liste au démarrage
// puis chaque création / modification / suppression à tous les clients.
const spotsSlice = createSlice({
  name: 'spots',
  initialState: seedSpots,
  reducers: {
    setSpots: (state, action) => action.payload,
    addSpot: (state, action) => {
      if (!state.some((spot) => spot.id === action.payload.id)) {
        state.push(action.payload);
      }
    },
    updateSpot: (state, action) => {
      const spot = state.find((s) => s.id === action.payload.id);
      if (spot) {
        Object.assign(spot, action.payload);
      }
    },
    removeSpot: (state, action) => state.filter((spot) => spot.id !== action.payload),
  },
});

export const { setSpots, addSpot, updateSpot, removeSpot } = spotsSlice.actions;
export default spotsSlice.reducer;
