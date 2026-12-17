/** Base URL is public and should contain only the API origin, never credentials. */
export function resolveApiUrl(base:string|undefined,path:string):string{return `${(base||'').trim().replace(/\/+$/,'')}${path}`}
export const apiUrl=(path:string):string=>resolveApiUrl(import.meta.env.VITE_API_BASE_URL as string|undefined,path);
