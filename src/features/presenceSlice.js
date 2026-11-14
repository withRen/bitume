import { createSlice } from '@reduxjs/toolkit';

// Nombre de personnes connectées au chat de chaque spot : { [spotId]: nombre }
const presenceSlice = createSlice({
  name: 'presence',
  initialState: {},
  reducers: {
    setPresence: (state, action) => action.payload,
  },
});

export const { setPresence } = presenceSlice.actions;
export default presenceSlice.reducer;
