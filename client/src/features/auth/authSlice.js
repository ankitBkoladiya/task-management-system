import { createSlice } from '@reduxjs/toolkit'

const tokenFromStorage = (() => {
  try {
    return localStorage.getItem('token') || null
  } catch {
    return null
  }
})()

const userFromStorage = (() => {
  try {
    const raw = localStorage.getItem('user')
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
})()

const slice = createSlice({
  name: 'auth',
  initialState: { token: tokenFromStorage, user: userFromStorage },
  reducers: {
    setCredentials: (state, action) => {
      const { token, user } = action.payload
      state.token = token
      state.user = user
      try {
        localStorage.setItem('token', token || '')
        localStorage.setItem('user', JSON.stringify(user || null))
      } catch {}
    },
    logout: (state) => {
      state.token = null
      state.user = null
      try {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
      } catch {}
    },
    updateUser: (state, action) => {
      state.user = { ...(state.user || {}), ...(action.payload || {}) }
      try {
        localStorage.setItem('user', JSON.stringify(state.user))
      } catch {}
    }
  },
})

export const { setCredentials, logout, updateUser } = slice.actions
export default slice.reducer
