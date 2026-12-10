/** While there is no back end: waits about as long as a real save would, so a button can show that it is working. */
export const aMoment = () => new Promise<void>((resolve) => setTimeout(resolve, 400));
