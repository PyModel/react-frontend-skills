import { getUser } from './lib'
export const profile = async (id: number) => (await getUser(id)).name
export const counter = { value: 0 }
