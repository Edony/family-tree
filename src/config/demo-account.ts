/**
 * The account to try the app with while there is no back end: Clara Bennett, the member the sample family
 * is seen by. It is not a real account and only works on this front end.
 */
export const demoAccount = {
  email: "clara@bennetts.test",
  password: "OrchardWedding2012",
} as const;

/**
 * The account to see the app as an ordinary member: Hannah Tran, Clara's sister-in-law, who joined through
 * Clara's invitation. She sees what the family shares and what she added herself, and nothing that is the
 * founder's alone. Not a real account; it only works on this front end.
 */
export const memberAccount = {
  email: "hannah@bennetts.test",
  password: "SundayLunch-2010",
} as const;

/**
 * The account to try the admin area with: someone of the platform's own team. Logging in with it leads to /admin.
 * Not a real account; it only works on this front end.
 */
export const adminAccount = {
  email: "admin@familytree.test",
  password: "Admin-3f6827-demo",
} as const;
