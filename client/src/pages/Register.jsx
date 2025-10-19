import { Formik, Form, Field, ErrorMessage } from 'formik'
import * as Yup from 'yup'
import { useRegisterMutation } from '../services/authApi'
import { useDispatch } from 'react-redux'
import { setCredentials } from '../features/auth/authSlice'
import { toast } from 'react-toastify'
import { Link, useNavigate } from 'react-router-dom'
import { Box, Paper, Typography, TextField, Button, Stack } from '@mui/material'

const schema = Yup.object({
  name: Yup.string().min(2).required('Required'),
  email: Yup.string().email().required('Required'),
  password: Yup.string().min(6).required('Required'),
})

export default function Register() {
  const [registerUser, { isLoading } ] = useRegisterMutation()
  const dispatch = useDispatch()
  const navigate = useNavigate()
  return (
    <Box>
      <Paper className="glass container-narrow" sx={{ p: 4 }}>
        <Typography variant="h5" fontWeight={700} gutterBottom>Register</Typography>
        <Formik
          initialValues={{ name: '', email: '', password: '' }}
          validationSchema={schema}
          onSubmit={async (values) => {
            try {
              const res = await registerUser(values).unwrap()
              dispatch(setCredentials(res))
              toast.success('Registered')
              navigate('/')
            } catch (e) {
              toast.error(e?.data?.message || 'Register failed')
            }
          }}
        >
          {({ handleChange }) => (
            <Form>
              <Stack spacing={2}>
                <div>
                  <TextField fullWidth label="Name" name="name" onChange={handleChange} />
                  <Typography color="error" variant="caption"><ErrorMessage name="name" /></Typography>
                </div>
                <div>
                  <TextField fullWidth label="Email" name="email" type="email" onChange={handleChange} />
                  <Typography color="error" variant="caption"><ErrorMessage name="email" /></Typography>
                </div>
                <div>
                  <TextField fullWidth label="Password" name="password" type="password" onChange={handleChange} />
                  <Typography color="error" variant="caption"><ErrorMessage name="password" /></Typography>
                </div>
                <Button type="submit" variant="contained" disabled={isLoading}>
                  {isLoading ? 'Registering...' : 'Register'}
                </Button>
              </Stack>
            </Form>
          )}
        </Formik>
        <Typography mt={2}>
          Have an account? <Link to="/login">Login</Link>
        </Typography>
      </Paper>
    </Box>
  )
}
