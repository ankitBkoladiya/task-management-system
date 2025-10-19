import { Formik, Form, Field, ErrorMessage } from 'formik'
import * as Yup from 'yup'
import { useLoginMutation } from '../services/authApi'
import { useDispatch } from 'react-redux'
import { setCredentials } from '../features/auth/authSlice'
import { toast } from 'react-toastify'
import { Link, useNavigate } from 'react-router-dom'
import { Box, Paper, Typography, TextField, Button, Stack } from '@mui/material'

const schema = Yup.object({
  email: Yup.string().email().required('Required'),
  password: Yup.string().min(6).required('Required'),
})

export default function Login() {
  const [login, { isLoading }] = useLoginMutation()
  const dispatch = useDispatch()
  const navigate = useNavigate()
  return (
    <Box className="auth-bg">
      <Paper className="glass container-narrow" sx={{ p: 4 }}>
        <Typography variant="h5" fontWeight={700} gutterBottom>Login</Typography>
        <Formik
          initialValues={{ email: '', password: '' }}
          validationSchema={schema}
          onSubmit={async (values) => {
            try {
              const res = await login(values).unwrap()
              dispatch(setCredentials(res))
              toast.success('Logged in')
              navigate('/')
            } catch (e) {
              toast.error(e?.data?.message || 'Login failed')
            }
          }}
        >
          {({ handleChange }) => (
            <Form>
              <Stack spacing={2}>
                <div>
                  <TextField fullWidth label="Email" name="email" type="email" onChange={handleChange} />
                  <Typography color="error" variant="caption"><ErrorMessage name="email" /></Typography>
                </div>
                <div>
                  <TextField fullWidth label="Password" name="password" type="password" onChange={handleChange} />
                  <Typography color="error" variant="caption"><ErrorMessage name="password" /></Typography>
                </div>
                <Button type="submit" variant="contained" disabled={isLoading}>
                  {isLoading ? 'Logging in...' : 'Login'}
                </Button>
              </Stack>
            </Form>
          )}
        </Formik>
        <Typography mt={2}>
          No account? <Link to="/register">Register</Link>
        </Typography>
      </Paper>
    </Box>
  )
}
