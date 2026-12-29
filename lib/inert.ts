/** Bloc hors écran : ni focus clavier, ni lecteur d'écran. React 18 attend une chaîne, ses types un booléen. */
export const inertWhen = (hidden: boolean): { inert?: boolean } => (hidden ? { inert: "" as unknown as boolean } : {});
