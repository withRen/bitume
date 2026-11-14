// Lecture / écriture localStorage protégées (navigation privée, stockage bloqué)

export const lireStockage = (cle, valeurParDefaut) => {
  try {
    const brut = localStorage.getItem(cle);
    return brut ? JSON.parse(brut) : valeurParDefaut;
  } catch {
    return valeurParDefaut;
  }
};

export const ecrireStockage = (cle, valeur) => {
  try {
    localStorage.setItem(cle, JSON.stringify(valeur));
  } catch {
    // stockage indisponible : on continue sans persister
  }
};
