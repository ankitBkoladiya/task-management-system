import { api } from './api'

export const authApi = api.injectEndpoints({
  endpoints: (build) => ({
    register: build.mutation({
      query: (body) => ({ url: '/auth/register', method: 'POST', body }),
      invalidatesTags: ['Me'],
    }),
    login: build.mutation({
      query: (body) => ({ url: '/auth/login', method: 'POST', body }),
      invalidatesTags: ['Me'],
    }),
    me: build.query({
      query: () => ({ url: '/auth/me' }),
      providesTags: ['Me'],
    }),
  }),
})

export const { useRegisterMutation, useLoginMutation, useMeQuery } = authApi
