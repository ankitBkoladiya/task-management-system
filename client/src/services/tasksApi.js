import { api } from './api'

export const tasksApi = api.injectEndpoints({
  endpoints: (build) => ({
    listTasks: build.query({
      query: ({ status, due } = {}) => {
        const params = new URLSearchParams()
        if (status) params.set('status', status)
        if (due) params.set('due', due)
        return { url: `/tasks?${params.toString()}` }
      },
      providesTags: (result) => [{ type: 'Tasks', id: 'LIST' }],
    }),
    getTask: build.query({
      query: (id) => ({ url: `/tasks/${id}` }),
      providesTags: (_, __, id) => [{ type: 'Tasks', id }],
    }),
    createTask: build.mutation({
      query: (data) => ({ url: '/tasks', method: 'POST', body: data }),
      invalidatesTags: [{ type: 'Tasks', id: 'LIST' }],
    }),
    updateTask: build.mutation({
      query: ({ id, data }) => ({ url: `/tasks/${id}`, method: 'PUT', body: data }),
      invalidatesTags: (r, e, arg) => [{ type: 'Tasks', id: 'LIST' }, { type: 'Tasks', id: arg.id }],
    }),
    deleteTask: build.mutation({
      query: (id) => ({ url: `/tasks/${id}`, method: 'DELETE' }),
      invalidatesTags: [{ type: 'Tasks', id: 'LIST' }],
    }),
    exportCsv: build.query({
      query: () => ({ url: '/tasks/export/csv' }),
    }),
  }),
})

export const { useListTasksQuery, useGetTaskQuery, useCreateTaskMutation, useUpdateTaskMutation, useDeleteTaskMutation } = tasksApi
