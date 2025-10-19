import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import {
  useListTasksQuery,
  useCreateTaskMutation,
  useUpdateTaskMutation,
  useDeleteTaskMutation
} from '../services/tasksApi'
import io from 'socket.io-client'
import { toast } from 'react-toastify'
import {
  Box, Button, Card, CardActions, CardContent, Chip,
  Dialog, DialogActions, DialogContent, DialogTitle,
  Grid, Stack, TextField, MenuItem, Typography
} from '@mui/material'
import DoneIcon from '@mui/icons-material/Done';
import UndoIcon from '@mui/icons-material/Undo';
import DeleteIcon from '@mui/icons-material/Delete';
import DownloadIcon from '@mui/icons-material/Download';
import EditIcon from '@mui/icons-material/Edit';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';

const API_BASE = import.meta.env.VITE_API_URL?.replace(/\/api$/, '') || 'http://localhost:5000'

export default function Dashboard() {
  const token = useSelector((s) => s.auth.token)
  const [filters, setFilters] = useState({ status: '', due: '' })
  const { data: tasks = [], isFetching, refetch } = useListTasksQuery({
    status: filters.status || undefined,
    due: filters.due || undefined
  })
  const [createTask, { isLoading: creating }] = useCreateTaskMutation()
  const [updateTask, { isLoading: updating }] = useUpdateTaskMutation()
  const [deleteTask, { isLoading: deleting }] = useDeleteTaskMutation()
  const [open, setOpen] = useState(false)
  const [editOpen, setEditOpen] = useState(false)
  const [editing, setEditing] = useState(null)

  useEffect(() => {
    const socket = io(API_BASE, {
      extraHeaders: { Authorization: `Bearer ${token}` }
    })
    socket.on('task:updated', () => refetch())
    return () => socket.close()
  }, [token, refetch])

  const onCreate = async (e) => {
    e.preventDefault()
    const form = e.currentTarget
    const data = new FormData(form)
    if (!data.get('title')) {
      toast.error('Title required')
      return
    }
    try {
      await createTask(data).unwrap()
      toast.success('Task created')
      form.reset()
      setOpen(false)
      refetch()
    } catch (e) {
      toast.error(e?.data?.message || 'Create failed')
    }
  }

  const onUpdateStatus = async (id, status) => {
    try {
      const form = new FormData()
      form.append('status', status)
      await updateTask({ id, data: form }).unwrap()
      toast.success('Task updated')
      refetch()
    } catch (e) {
      toast.error('Update failed')
    }
  }

  const onDelete = async (id) => {
    if (!confirm('Delete task?')) return
    try {
      await deleteTask(id).unwrap()
      toast.success('Task deleted')
      refetch()
    } catch (e) {
      toast.error('Delete failed')
    }
  }

  const onEditSubmit = async (e) => {
    e.preventDefault()
    if (!editing?._id) return
    const form = e.currentTarget
    const data = new FormData(form)

    const payload = new FormData()
    const title = data.get('title')
    const description = data.get('description')
    const dueDate = data.get('dueDate')
    const file = data.get('file')

    if (title) payload.append('title', title)
    if (description) payload.append('description', description)
    if (dueDate) payload.append('dueDate', dueDate)
    if (file && file.size) payload.append('file', file)

    try {
      await updateTask({ id: editing._id, data: payload }).unwrap()
      toast.success('Task updated')
      setEditOpen(false)
      setEditing(null)
      refetch()
    } catch (e) {
      toast.error(e?.data?.message || 'Update failed')
    }
  }

  return (
    <Box
      sx={{
        p: { xs: 2, md: 4 },
        minHeight: '100vh',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'flex-start',
        // background: 'linear-gradient(135deg, #f0f4ff 0%, #d9e8ff 100%)'
      }}
    >
      <Box
        sx={{
          width: '100%',
          maxWidth: '1200px',
          background: 'rgba(255, 255, 255, 0.30)',
          borderRadius: '20px',
          boxShadow: '0 8px 32px 0 rgba(14, 30, 64, 0.12)',
          backdropFilter: 'blur(14px)',
          WebkitBackdropFilter: 'blur(14px)',
          border: '1px solid rgba(255, 255, 255, 0.4)',
          p: { xs: 3, md: 4 },
        }}
      >
        {/* Header */}
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={2}
          alignItems={{ xs: 'stretch', sm: 'center' }}
          justifyContent="space-between"
          sx={{ mb: 3 }}
        >
          <Typography
            variant="h4"
            fontWeight={700}
            sx={{
              color: '#0B2545', // Dark slate blue
              textShadow: '1px 1px 4px rgba(11, 37, 69, 0.15)',
            }}
          >
            Task Manager
          </Typography>

          {/* Filters */}
          <Stack direction="row" spacing={2}>
            <TextField
              select
              size="small"
              label="Status"
              sx={{ minWidth: 160 }}
              value={filters.status}
              onChange={(e) => setFilters(f => ({ ...f, status: e.target.value }))}
              color="primary"
            >
              <MenuItem value="">All</MenuItem>
              <MenuItem value="Pending">Pending</MenuItem>
              <MenuItem value="Completed">Completed</MenuItem>
            </TextField>

            <TextField
              size="small"
              type="date"
              label="Due"
              InputLabelProps={{ shrink: true }}
              value={filters.due}
              onChange={(e) => setFilters(f => ({ ...f, due: e.target.value }))}
              color="primary"
            />

            {/* <Button
              variant="outlined"
              disabled={isFetching}
              onClick={() => refetch()}
              sx={{
                color: '#3B82F6',
                borderColor: '#3B82F6',
                '&:hover': {
                  backgroundColor: '#e0e7ff',
                  borderColor: '#2563eb',
                  color: '#2563eb'
                }
              }}
            >
              Apply
            </Button> */}
            <Button
              variant="contained"
              onClick={() => setOpen(true)}
              sx={{
                backgroundColor: '#1E40AF',
                '&:hover': { backgroundColor: '#1E3A8A' }
              }}
            >
              Create Task
            </Button>
          </Stack>
        </Stack>

        {/* Loading */}
        {isFetching && (
          <Typography color="#0B2545" fontWeight={600} align="center">
            Loading...
          </Typography>
        )}

        {/* Task List */}
        <Grid container spacing={3}>
          {tasks.map((t) => (
            <Grid item xs={12} sm={6} md={4} key={t._id}>
             <Card
  variant="outlined"
  sx={{
    borderRadius: '16px',
    background: 'rgba(255, 255, 255, 0.6)',
    boxShadow: '0 10px 30px rgba(0, 0, 0, 0.08)',
    backdropFilter: 'blur(14px)',
    WebkitBackdropFilter: 'blur(14px)',
    border: '1px solid rgba(100, 116, 139, 0.2)',
    transition: 'all 0.3s ease',
    '&:hover': {
      boxShadow: '0 12px 36px rgba(30, 64, 175, 0.2)',
      transform: 'translateY(-3px)',
    },
  }}
>
  <CardContent>
    <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
      <Box>
        <Typography variant="h6" sx={{ color: '#0F172A', fontWeight: 700, mb: 0.5 }}>
          {t.title}
        </Typography>

        {t.description && (
          <Typography variant="body2" sx={{ color: '#475569', mb: 1 }}>
            {t.description}
          </Typography>
        )}

        {t.dueDate && (
          <Typography variant="caption" sx={{ color: '#64748B' }}>
            📅 Due: {new Date(t.dueDate).toLocaleDateString()}
          </Typography>
        )}
      </Box>

      <Chip
        size="small"
        icon={
          t.status === 'Completed' ? (
            <CheckCircleIcon sx={{ color: '#fff' }} />
          ) : (
            <HourglassEmptyIcon sx={{ color: '#fff' }} />
          )
        }
        label={t.status}
        sx={{
          bgcolor: t.status === 'Completed' ? '#16A34A' : '#F59E0B',
          color: '#fff',
          fontWeight: 600,
          boxShadow: '0 1px 5px rgba(0,0,0,0.15)',
        }}
      />
    </Stack>
  </CardContent>

  <CardActions sx={{ pb: 2, gap: 1.5, flexWrap: 'wrap' }}>
    <Button
      size="small"
      variant="outlined"
      startIcon={<EditIcon />}
      onClick={() => { setEditing(t); setEditOpen(true) }}
      sx={{
        fontSize: '11px',
        px: 2,
        mr: 1,
        borderColor: '#93C5FD',
        '&:hover': { backgroundColor: '#DBEAFE', borderColor: '#60A5FA' },
      }}
    >
      Edit
    </Button>

    <Button
      size="small"
      variant="outlined"
      startIcon={t.status === 'Pending' ? <DoneIcon /> : <UndoIcon />}
      onClick={() => onUpdateStatus(t._id, t.status === 'Pending' ? 'Completed' : 'Pending')}
      disabled={updating}
      sx={{
        color: '#1D4ED8',
        fontSize:"11px",
        px:2,
        borderColor: '#93C5FD',
        fontWeight: 600,
        '&:hover': {
          backgroundColor: '#DBEAFE',
          borderColor: '#60A5FA',
        },
      }}
    >
      Mark {t.status === 'Pending' ? 'Completed' : 'Pending'}
    </Button>

    <Button
      size="small"
      variant="outlined"
      color="error"
      startIcon={<DeleteIcon />}
      onClick={() => onDelete(t._id)}
      disabled={deleting}
      sx={{
        fontSize:"11px",
        px:3,
        borderColor: '#FCA5A5',
        '&:hover': {
          backgroundColor: '#FEE2E2',
          borderColor: '#F87171',
        },
      }}
    >
      Delete
    </Button>

    {t.fileUrl && (
      <Button
        size="small"
        variant="outlined"
        startIcon={<DownloadIcon />}
        component="a"
        href={t.fileUrl}
        target="_blank"
        sx={{
          fontSize:"11px",
          px:3,
          color: '#2563EB',
          borderColor: '#2563EB',
          '&:hover': {
            backgroundColor: '#EFF6FF',
            borderColor: '#60A5FA',
          },
        }}
      >
        Download
      </Button>
    )}
  </CardActions>
</Card>
            </Grid>
          ))}
        </Grid>

        {/* Dialog for Create Task */}
        <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
          <DialogTitle sx={{ color: '#0B2545', fontWeight: 700 }}>Create Task</DialogTitle>
          <form onSubmit={onCreate}>
            <DialogContent
              sx={{
                background: 'rgba(255, 255, 255, 0.55)',
                backdropFilter: 'blur(14px)',
                borderRadius: '20px',
                pb: 3,
              }}
            >
              <Stack spacing={2}>
                <TextField name="title" label="Title" fullWidth color="primary" />
                <TextField
                  name="description"
                  label="Description"
                  fullWidth
                  multiline
                  minRows={3}
                  color="primary"
                />
                <TextField
                  name="dueDate"
                  type="date"
                  label="Due date"
                  fullWidth
                  InputLabelProps={{ shrink: true }}
                  color="primary"
                />
                <input
                  name="file"
                  type="file"
                  accept=".pdf,.docx,.jpg,.jpeg,.png"
                  style={{ marginTop: 8, borderRadius: 8 }}
                />
              </Stack>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setOpen(false)} sx={{ color: '#0B2545', fontWeight: 600 }}>
                Cancel
              </Button>
              <Button
                type="submit"
                variant="contained"
                disabled={creating}
                sx={{
                  backgroundColor: '#1E40AF',
                  '&:hover': { backgroundColor: '#1E3A8A' },
                  fontWeight: 600
                }}
              >
                Create
              </Button>
            </DialogActions>
          </form>
        </Dialog>

        {/* Dialog for Edit Task */}
        <Dialog open={editOpen} onClose={() => { setEditOpen(false); setEditing(null) }} maxWidth="sm" fullWidth>
          <DialogTitle sx={{ color: '#0B2545', fontWeight: 700 }}>Edit Task</DialogTitle>
          <form onSubmit={onEditSubmit}>
            <DialogContent
              sx={{
                background: 'rgba(255, 255, 255, 0.55)',
                backdropFilter: 'blur(14px)',
                borderRadius: '20px',
                pb: 3,
              }}
            >
              <Stack spacing={2}>
                <TextField name="title" label="Title" fullWidth color="primary" defaultValue={editing?.title || ''} />
                <TextField
                  name="description"
                  label="Description"
                  fullWidth
                  multiline
                  minRows={3}
                  color="primary"
                  defaultValue={editing?.description || ''}
                />
                <TextField
                  name="dueDate"
                  type="date"
                  label="Due date"
                  fullWidth
                  InputLabelProps={{ shrink: true }}
                  color="primary"
                  defaultValue={editing?.dueDate ? new Date(editing.dueDate).toISOString().slice(0,10) : ''}
                />
                <input
                  name="file"
                  type="file"
                  accept=".pdf,.docx,.jpg,.jpeg,.png"
                  style={{ marginTop: 8, borderRadius: 8 }}
                />
              </Stack>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => { setEditOpen(false); setEditing(null) }} sx={{ color: '#0B2545', fontWeight: 600 }}>
                Cancel
              </Button>
              <Button
                type="submit"
                variant="contained"
                disabled={updating}
                sx={{
                  backgroundColor: '#1E40AF',
                  '&:hover': { backgroundColor: '#1E3A8A' },
                  fontWeight: 600
                }}
              >
                Save
              </Button>
            </DialogActions>
          </form>
        </Dialog>
      </Box>
    </Box>
  )
}
