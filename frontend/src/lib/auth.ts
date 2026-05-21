export const saveClientSession = (data: {clientId: number; nomComplet: string; email: string}) => {
  localStorage.setItem('clientId',    String(data.clientId))
  localStorage.setItem('clientNom',   data.nomComplet)
  localStorage.setItem('clientEmail', data.email)
}

export const saveAdminSession = (data: {adminId: number; nomComplet: string; email: string; role: string}) => {
  localStorage.setItem('adminId',    String(data.adminId))
  localStorage.setItem('adminNom',   data.nomComplet)
  localStorage.setItem('adminEmail', data.email)
  localStorage.setItem('adminRole',  data.role)
}

export const clearClientSession = () => {
  ['clientId','clientNom','clientEmail'].forEach(k => localStorage.removeItem(k))
}

export const clearAdminSession = () => {
  ['adminId','adminNom','adminEmail','adminRole'].forEach(k => localStorage.removeItem(k))
}

export const getClientId  = (): number|null => {
  const v = typeof window !== 'undefined' ? localStorage.getItem('clientId') : null
  return v ? Number(v) : null
}
export const getClientNom = (): string => typeof window !== 'undefined' ? localStorage.getItem('clientNom') || '' : ''
export const getAdminId   = (): number|null => {
  const v = typeof window !== 'undefined' ? localStorage.getItem('adminId') : null
  return v ? Number(v) : null
}
export const getAdminNom  = (): string => typeof window !== 'undefined' ? localStorage.getItem('adminNom') || '' : ''
export const getAdminRole = (): string => typeof window !== 'undefined' ? localStorage.getItem('adminRole') || '' : ''

export const isClientLoggedIn = (): boolean => getClientId() !== null
export const isAdminLoggedIn  = (): boolean => getAdminId()  !== null
