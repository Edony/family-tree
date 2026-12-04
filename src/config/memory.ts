/**
 * What one memory can hold. The video limit is not final yet: this is the only place to change it,
 * and every message about it on the platform reads from here.
 */
export const memoryLimits = {
  /** One video per memory, no longer than this */
  videoMinutes: 3,
  videoMegabytes: 500,
  /** Photos in one memory */
  photos: 30,
  photoMegabytes: 25,
};
