export const getUser = async (id: number) => ({ id, name: 'real' })
export const greet = async (id: number) => `Hello ${(await getUser(id)).name}`
export class LibError extends Error {}
