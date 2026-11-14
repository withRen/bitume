import { createSlice } from '@reduxjs/toolkit';
import { lireStockage } from '../data/stockage';

// Pseudo choisi à la première visite + compteur de messages envoyés (pour le garage)
const userSlice = createSlice({
  name: 'user',
  initialState: lireStockage('bitume-user', { pseudo: '', messages: 0, depuis: new Date().toISOString() }),
  reducers: {
    setPseudo: (state, action) => {
      state.pseudo = action.payload;
    },
    incrementMessages: (state) => {
      state.messages += 1;
    },
  },
});

export const { setPseudo, incrementMessages } = userSlice.actions;
export default userSlice.reducer;
