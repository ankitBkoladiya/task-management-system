import { Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { logout } from '../features/auth/authSlice'
import { Outlet } from 'react-router-dom'
import { AppBar, Toolbar, Typography, Button, Box, Container } from '@mui/material'

export default function Navbar() {
  const user = useSelector((s) => s.auth.user)
  const dispatch = useDispatch()
  const navigate = useNavigate()
  return (
    <Box width={"100vw"}>
      <AppBar position="sticky" color="transparent" elevation={0} sx={{ backdropFilter: 'blur(8px)', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
        <Toolbar sx={{ display: 'flex', gap: 2 }}>
          <Typography variant="h6" sx={{ fontWeight: 700, color:"white" }}>Task Manager</Typography>
          <Button color="inherit" sx={{ fontWeight: 700, color:"white" }} component={Link} to="/">Dashboard</Button>
          <Button color="inherit" sx={{ fontWeight: 700, color:"white" }} component={Link} to="/profile">Profile</Button>
          <Box sx={{ ml: 'auto', display: 'flex', alignItems: 'center', gap: 2 }}>
            {user && <Typography variant="body2" sx={{ fontWeight: 700, color:"white" }}>Hi, {user.name}</Typography>}
            <Button variant="outlined" sx={{ fontWeight: 700, color:"white" }} color="inherit" onClick={() => { dispatch(logout()); navigate('/login') }}>Logout</Button>
          </Box>
        </Toolbar>
      </AppBar>
      <Container className="dashboard-bg no-scrollbar" sx={{ py: 3, minHeight: 'calc(100vh - 64px)', overflow: 'hidden' }}>
        <Outlet />
      </Container>
    </Box>
  )
}
