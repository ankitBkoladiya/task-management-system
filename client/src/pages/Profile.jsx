import { useSelector, useDispatch } from 'react-redux';
import { useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { updateUser } from '../features/auth/authSlice';
import {
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  Typography,
  LinearProgress,
  Stack,
} from '@mui/material';
import UploadFileIcon from '@mui/icons-material/UploadFile';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export default function Profile() {
  const user = useSelector((s) => s.auth.user);
  const token = useSelector((s) => s.auth.token);
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(false);

  const onUpload = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const file = form.avatar.files?.[0];
    if (!file) {
      toast.error('Please select an image');
      return;
    }

    const data = new FormData();
    data.append('avatar', file);

    try {
      setLoading(true);
      const res = await axios.post(`${API_BASE}/users/me/avatar`, data, {
        headers: { Authorization: `Bearer ${token}` },
        withCredentials: true,
      });
      dispatch(updateUser({ avatarUrl: res.data.avatarUrl }));
      toast.success('Avatar updated successfully');
      form.reset();
    } catch (e) {
      toast.error(e?.response?.data?.message || 'Upload failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'center',
        mt: 5,
        px: 2,
       
       
      }}
    >
      <Card
        sx={{
          maxWidth: 500,
          width: '100%',
          background: 'rgba(255, 255, 255, 0.4)',
          borderRadius: '20px',
          boxShadow: '0 12px 36px rgba(0, 0, 0, 0.1)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          border: '1px solid rgba(255, 255, 255, 0.3)',
          p: { xs: 3, md: 4 },
        }}
      >
        <CardHeader
          title="Your Profile"
          sx={{
            textAlign: 'center',
            '& .MuiTypography-root': {
              fontWeight: 700,
              fontSize: '1.5rem',
              color: '#1e3a8a',
            },
          }}
        />

        <CardContent>
          <Stack spacing={2} alignItems="center">
            <Avatar
              src={user?.avatarUrl}
              alt={user?.name}
              sx={{
                width: 100,
                height: 100,
                boxShadow: '0 4px 10px rgba(0,0,0,0.15)',
                bgcolor: '#c7d2fe',
                fontSize: '2rem',
              }}
            >
              {user?.name?.[0]}
            </Avatar>

            <Typography variant="body1" sx={{ color: '#1e293b' }}>
              <strong>Name:</strong> {user?.name}
            </Typography>
            <Typography variant="body1" sx={{ color: '#334155' }}>
              <strong>Email:</strong> {user?.email}
            </Typography>

            <Box
              component="form"
              onSubmit={onUpload}
              sx={{
                mt: 3,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 2,
                width: '100%',
              }}
            >
              <input
                type="file"
                name="avatar"
                accept="image/png, image/jpeg"
                style={{ display: 'none' }}
                id="upload-input"
              />
              <label htmlFor="upload-input" style={{ width: '100%' }}>
                <Button
                  variant="outlined"
                  component="span"
                  startIcon={<UploadFileIcon />}
                  fullWidth
                  sx={{
                    borderColor: '#93c5fd',
                    color: '#1d4ed8',
                    fontWeight: 600,
                    '&:hover': {
                      backgroundColor: '#e0f2fe',
                      borderColor: '#60a5fa',
                    },
                  }}
                >
                  Choose Avatar
                </Button>
              </label>

              <Button
                type="submit"
                variant="contained"
                color="primary"
                fullWidth
                disabled={loading}
                sx={{
                  fontWeight: 600,
                  backgroundColor: '#2563eb',
                  '&:hover': { backgroundColor: '#1e40af' },
                }}
              >
                {loading ? 'Uploading...' : 'Upload Avatar'}
              </Button>

              {loading && <LinearProgress sx={{ width: '100%' }} />}
            </Box>
          </Stack>
        </CardContent>
      </Card>
    </Box>
  );
}
