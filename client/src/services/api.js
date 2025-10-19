import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'

const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

export const api = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({
    baseUrl,
    prepareHeaders: (headers, { getState }) => {
      const token = getState()?.auth?.token
      if (token) headers.set('authorization', `Bearer ${token}`)
      return headers
    },
    credentials: 'include',
  }),
  tagTypes: ['Me', 'Tasks'],
  endpoints: () => ({}),
})
