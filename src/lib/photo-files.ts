/** Whether a file is a photograph. A computer may not know an iPhone's HEIC by its type, only by its name. */
export const isPhoto = (file: File) => file.type.startsWith("image/") || /\.hei[cf]$/i.test(file.name);
