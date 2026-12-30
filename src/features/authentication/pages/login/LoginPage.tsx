import { useState, useEffect, useRef } from 'react'
import type { CSSProperties, FormEvent } from 'react'

import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Link,
  TextField,
  Typography
} from '@mui/material'

import AccountTreeOutlinedIcon from '@mui/icons-material/AccountTreeOutlined'
import AutorenewOutlinedIcon from '@mui/icons-material/AutorenewOutlined'
import BlockOutlinedIcon from '@mui/icons-material/BlockOutlined'
import CloseIcon from '@mui/icons-material/Close'
import ConfirmationNumberOutlinedIcon from '@mui/icons-material/ConfirmationNumberOutlined'
import HistoryOutlinedIcon from '@mui/icons-material/HistoryOutlined'
import HourglassEmptyOutlinedIcon from '@mui/icons-material/HourglassEmptyOutlined'

import './LoginPage.css'
import {
  clearAccessToken,
  exchangeAuthCode,
  getAuthSession,
  getCurrentUser,
  requestAccess,
  type AuthUser
} from '../../services/auth/authServices'

// --------------------------------------------------
// Login component types
// --------------------------------------------------

export interface LoginPageProps {
  onLoginSuccess?: (user: AuthUser) => void
  initialScreen?: 'login' | 'pending' | 'denied'
  initialEmail?: string
  deniedReason?: 'domain' | 'inactive'
}

type AuthScreen = 'login' | 'pending' | 'denied'

type InfoDialog = 'notice' | 'terms' | 'support' | null

// --------------------------------------------------
// Backend configuration
// --------------------------------------------------

const GOOGLE_LOGIN_URL = `http://10.7.17.237.nip.io:8081/oauth2/authorization/google`

const WORKFLOW_STEPS = [
  'Open',
  'Assigned',
  'In progress',
  'Review',
  'QA',
  'Done'
]

// --------------------------------------------------
// Login component
// --------------------------------------------------

function LoginPage ({
  onLoginSuccess,
  initialScreen = 'login',
  initialEmail = '',
  deniedReason: initialDeniedReason = 'inactive'
}: LoginPageProps) {
  const [screen, setScreen] = useState<AuthScreen>(initialScreen)

  const [pendingEmail, setPendingEmail] = useState<string>(initialEmail)

  const [deniedReason, setDeniedReason] = useState<'domain' | 'inactive'>(
    initialDeniedReason
  )

  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const [accessRequested, setAccessRequested] = useState(false)

  const [requestDialogOpen, setRequestDialogOpen] = useState(false)

  const [requestNote, setRequestNote] = useState('')

  const [infoDialog, setInfoDialog] = useState<InfoDialog>(null)

  const [isAuthenticating, setIsAuthenticating] = useState(false)

  const [isRequestingAccess, setIsRequestingAccess] = useState(false)

  const callbackStartedRef = useRef(false)

  // --------------------------------------------------
  // Google login redirect
  // --------------------------------------------------

  const handleContinueWithGoogle = () => {
    setErrorMessage(null)
    setIsAuthenticating(true)

    window.location.assign(GOOGLE_LOGIN_URL)
  }

  // --------------------------------------------------
  // Handle backend OAuth callback
  // --------------------------------------------------

  useEffect(() => {
    const currentUrl = new URL(window.location.href)

    console.log('Current URL', currentUrl)

    if (currentUrl.pathname !== '/auth/callback') {
      return
    }

    const processAuthCallback = async () => {
      const code = currentUrl.searchParams.get('code')
      const status = currentUrl.searchParams.get('status')
      const oauthError = currentUrl.searchParams.get('error')
      const email = currentUrl.searchParams.get('email')

      console.log('========== OAuth Callback ==========')
      console.log('Authorization code:', code)
      console.log('Account status:', status)
      console.log('OAuth error:', oauthError)

      // Step 1: Handle Google OAuth errors.
      if (oauthError) {
        console.error('Google OAuth error:', oauthError)

        if (
          oauthError === 'ACCESS_DENIED' ||
          oauthError === 'DOMAIN_NOT_ALLOWED'
        ) {
          setDeniedReason('domain')
          setScreen('denied')
          setErrorMessage(null)

          window.history.replaceState({}, '', '/')
          return
        }

        setErrorMessage('Google sign-in was unsuccessful. Please try again.')
        setScreen('login')
        window.history.replaceState({}, '', '/login')
        return
      }

      // Step 2: Handle pending approval without authorization code.
      if (!code && status === 'PENDING_APPROVAL') {
        console.log('Account is pending approval.')

        if (email) {
          setPendingEmail(email)
        }

        setScreen('pending')
        setErrorMessage(null)

        // Remove callback parameters from browser URL.
        window.history.replaceState({}, '', '/')

        return
      }

      // Step 3: Handle missing authorization code.
      if (!code) {
        setErrorMessage('Authentication code is missing. Please sign in again.')

        setScreen('login')
        window.history.replaceState({}, '', '/login')
        return
      }

      // Step 4: Prevent duplicate callback processing.
      if (callbackStartedRef.current) {
        return
      }

      callbackStartedRef.current = true

      setIsAuthenticating(true)
      setErrorMessage(null)

      try {
        // Step 5: Exchange temporary authorization code.
        await exchangeAuthCode(code)

        console.log('Authorization code exchanged successfully.')

        // Step 6: Retrieve authenticated user.
        const authUser: AuthUser = await getCurrentUser()

        console.log('Complete authenticated user:', authUser)
        console.log('Account status:', authUser.accountStatus)
        console.log('Status type:', typeof authUser.accountStatus)

        // Step 7: Remove temporary callback parameters.
        window.history.replaceState({}, '', '/')

        setPendingEmail(authUser.email)

        // Step 8: Handle account status.
        switch (authUser.accountStatus) {
          case 'ACTIVE': {
            if (onLoginSuccess) {
              onLoginSuccess(authUser)

              console.log('Logged in successfully')
              console.log('User name:', authUser.fullName)
            } else {
              setErrorMessage(
                'Login successful, but the application navigation is not configured.'
              )

              setScreen('login')
            }

            break
          }

          case 'PENDING':
          case 'PENDING_APPROVAL': {
            console.log('User account is waiting for approval.')

            setPendingEmail(authUser.email)
            setScreen('pending')

            break
          }

          case 'DEACTIVATED':
          case 'SUSPENDED': {
            setDeniedReason('inactive')
            setScreen('denied')

            break
          }

          default: {
            console.error('Unsupported account status:', authUser.accountStatus)

            throw new Error(
              'The backend returned an unsupported account status.'
            )
          }
        }
      } catch (error) {
        console.error('PTMS authentication error:', error)

        clearAccessToken()

        setErrorMessage(
          error instanceof Error
            ? error.message
            : 'Authentication failed. Please try again.'
        )

        setScreen('login')

        window.history.replaceState({}, '', '/login')

        // Allow another login attempt.
        callbackStartedRef.current = false
      } finally {
        setIsAuthenticating(false)
      }
    }

    void processAuthCallback()
  }, [onLoginSuccess])

  // --------------------------------------------------
  // Reset login
  // --------------------------------------------------

  const resetToLogin = () => {
    setScreen('login')
    setPendingEmail('')
    setErrorMessage(null)
    setAccessRequested(false)
    setDeniedReason('inactive')
    setRequestDialogOpen(false)
  }

  // --------------------------------------------------
  // Access request
  // --------------------------------------------------

  const handleSendAccessRequest = async (event: FormEvent<HTMLFormElement>) => {
    console.log('=====handleSendAccessRequest=============')
    event.preventDefault()

    // if (!pendingEmail) {
    //   console.log("Pending email: ", pendingEmail)
    //   setErrorMessage('User email is missing. Please sign in again.')
    //   return
    // }

    setIsRequestingAccess(true)
    setErrorMessage(null)

    try {
      console.log('inside try')
      const session = await getAuthSession()

      setPendingEmail(session.email)
      await requestAccess(requestNote.trim())

      // Update UI only after successful API response
      setRequestDialogOpen(false)
      setRequestNote('')
      setAccessRequested(true)
    } catch (error) {
      console.error('Access request failed:', error)

      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Unable to send access request. Please try again.'
      )
    } finally {
      setIsRequestingAccess(false)
    }
  }

  // --------------------------------------------------
  // Footer links
  // --------------------------------------------------

  const footerLinks = (
    <Box className='auth-links' component='footer'>
      <Link
        component='button'
        type='button'
        className='auth-footer-link'
        onClick={() => setInfoDialog('notice')}
      >
        Privacy notice
      </Link>

      <span aria-hidden='true'>·</span>

      <Link
        component='button'
        type='button'
        className='auth-footer-link'
        onClick={() => setInfoDialog('terms')}
      >
        Terms
      </Link>

      <span aria-hidden='true'>·</span>

      <Link
        component='button'
        type='button'
        className='auth-footer-link'
        onClick={() => setInfoDialog('support')}
      >
        Support
      </Link>
    </Box>
  )

  // --------------------------------------------------
  // UI
  // --------------------------------------------------

  return (
    <Box className='auth-wrap'>
      <Box className='auth-art' component='section' aria-label='About PTMS'>
        <Box className='auth-brand'>
          <Box className='auth-logo' aria-hidden='true'>
            <ConfirmationNumberOutlinedIcon fontSize='small' />
          </Box>

          <span>PTMS</span>
        </Box>

        <Typography component='h2' className='auth-headline'>
          Projects, tickets and QA in one place.
        </Typography>

        <Box component='ul' className='auth-features'>
          <li>
            <AccountTreeOutlinedIcon
              className='auth-feature-icon'
              aria-hidden='true'
            />
            <span>A different role in each project</span>
          </li>

          <li>
            <AutorenewOutlinedIcon
              className='auth-feature-icon'
              aria-hidden='true'
            />
            <span>One workflow from assignment to QA and done</span>
          </li>

          <li>
            <HistoryOutlinedIcon
              className='auth-feature-icon'
              aria-hidden='true'
            />
            <span>Every change recorded in the ticket history</span>
          </li>
        </Box>

        <Box className='auth-flow' aria-hidden='true'>
          {WORKFLOW_STEPS.map((label, index) => (
            <Box
              component='span'
              key={label}
              className='auth-flow-step'
              style={{ '--i': index } as CSSProperties}
            >
              {label}
            </Box>
          ))}
        </Box>
      </Box>

      <Box className='auth-card' component='main'>
        <Box className='auth-in'>
          {/* LOGIN SCREEN */}

          {screen === 'login' && (
            <>
              <Typography component='h1' className='auth-title'>
                Welcome back
              </Typography>

              <Typography className='auth-lead'>
                Sign in with your approved work account.
              </Typography>

              {errorMessage && (
                <Alert severity='error' className='auth-error-alert'>
                  {errorMessage}
                </Alert>
              )}

              <Button
                variant='outlined'
                fullWidth
                className='auth-google-btn'
                onClick={handleContinueWithGoogle}
                disabled={isAuthenticating}
                sx={{
                  width: '100%',
                  minHeight: 44,
                  textTransform: 'none'
                }}
              >
                {isAuthenticating
                  ? 'Redirecting to Google...'
                  : 'Continue with Google'}
              </Button>

              <Typography className='auth-hint'>
                Google authentication confirms who you are. It does not grant
                project roles; an administrator activates your account and
                managers add you to projects.
              </Typography>

              {footerLinks}
            </>
          )}

          {/* PENDING SCREEN */}

          {screen === 'pending' && (
            <>
              <Box className='auth-status-icon is-amber' aria-hidden='true'>
                <HourglassEmptyOutlinedIcon fontSize='medium' />
              </Box>

              <Typography component='h1' className='auth-title'>
                Your account is waiting for approval
              </Typography>

              {pendingEmail && (
                <Typography className='auth-body-copy'>
                  Signed in as <strong>{pendingEmail}</strong>
                </Typography>
              )}

              <Box className='auth-pend-box'>
                <span className='auth-pend-chip'>Pending approval</span>

                <ol>
                  <li className='is-done'>Google confirmed your identity</li>
                  <li>An administrator activates your account</li>
                  <li>A manager adds you to your projects with a role</li>
                </ol>
              </Box>

              {accessRequested ? (
                <Alert severity='success' className='auth-success-alert'>
                  Request sent. Administrators have been notified.
                </Alert>
              ) : (
                <Button
                  variant='contained'
                  fullWidth
                  className='auth-primary-btn'
                  onClick={() => setRequestDialogOpen(true)}
                >
                  Request access
                </Button>
              )}

              <Button
                variant='text'
                fullWidth
                className='auth-link-btn'
                onClick={resetToLogin}
              >
                Use a different account
              </Button>

              {footerLinks}
            </>
          )}

          {/* DENIED SCREEN */}

          {screen === 'denied' && (
            <>
              <Box className='auth-status-icon is-red' aria-hidden='true'>
                <BlockOutlinedIcon fontSize='medium' />
              </Box>

              <Typography component='h1' className='auth-title'>
                Access not available
              </Typography>

              <Typography className='auth-body-copy'>
                {deniedReason === 'domain'
                  ? 'This Google account isn’t approved for this application. Sign in with your work account.'
                  : 'Your account isn’t active. If you think this is a mistake, contact your administrator.'}
              </Typography>

              <Typography className='auth-hint'>
                For security, this message does not say whether an account or
                project exists.
              </Typography>

              <Button
                variant='contained'
                fullWidth
                className='auth-primary-btn'
                onClick={resetToLogin}
              >
                Back to sign-in
              </Button>

              {footerLinks}
            </>
          )}
        </Box>
      </Box>

      {/* Request Access Dialog */}

      <Dialog
        open={requestDialogOpen}
        onClose={() => setRequestDialogOpen(false)}
        fullWidth
        maxWidth='xs'
        className='auth-dialog'
        aria-labelledby='request-access-title'
        slotProps={{
          paper: {
            className: 'auth-dialog-paper'
          }
        }}
      >
        <Box component='form' onSubmit={handleSendAccessRequest}>
          <DialogTitle id='request-access-title' className='auth-dialog-title'>
            <span>Request access</span>

            <IconButton
              aria-label='Close'
              onClick={() => setRequestDialogOpen(false)}
              size='small'
            >
              <CloseIcon fontSize='small' />
            </IconButton>
          </DialogTitle>

          <DialogContent className='auth-dialog-content'>
            <label htmlFor='request-access-note' className='auth-field-label'>
              Note for the administrator
            </label>

            <TextField
              id='request-access-note'
              multiline
              minRows={3}
              fullWidth
              placeholder='Your team, manager, and the projects you need'
              value={requestNote}
              onChange={event => setRequestNote(event.target.value)}
            />
          </DialogContent>

          <DialogActions className='auth-dialog-actions'>
            <Button
              type='button'
              className='auth-secondary-btn'
              onClick={() => setRequestDialogOpen(false)}
            >
              Cancel
            </Button>

            <Button
              type='submit'
              variant='contained'
              className='auth-dialog-primary-btn'
              disabled={isRequestingAccess}
            >
              {isRequestingAccess ? 'Sending...' : 'Send request'}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      {/* Privacy Notice / Terms / Support Dialog */}

      <Dialog
        open={infoDialog !== null}
        onClose={() => setInfoDialog(null)}
        fullWidth
        maxWidth={infoDialog === 'support' ? 'xs' : 'sm'}
        className='auth-dialog'
        aria-labelledby='auth-info-title'
        slotProps={{
          paper: {
            className: 'auth-dialog-paper'
          }
        }}
      >
        <DialogTitle id='auth-info-title' className='auth-dialog-title'>
          <span>
            {infoDialog === 'notice' && 'Privacy notice'}
            {infoDialog === 'terms' && 'Terms of use'}
            {infoDialog === 'support' && 'Support'}
          </span>

          <IconButton
            aria-label='Close'
            onClick={() => setInfoDialog(null)}
            size='small'
          >
            <CloseIcon fontSize='small' />
          </IconButton>
        </DialogTitle>

        <DialogContent className='auth-dialog-content'>
          {infoDialog === 'notice' && (
            <Box className='auth-notice'>
              <Box className='auth-notice-meta'>
                <span>Version 1.0</span>
                <span className='auth-mock-badge'>Draft for Legal review</span>
              </Box>

              <h4>Who we are</h4>

              <p>
                PTMS is an internal tool operated by Acme Software for managing
                projects, tickets and quality checks.
              </p>

              <h4>What personal data we use</h4>

              <ul>
                <li>
                  Identity: name, work email, Google account identifier, profile
                  photo (optional)
                </li>
                <li>
                  Work data: project memberships and roles, tickets, comments,
                  attachments and their history
                </li>
                <li>
                  Security data: sign-in times, partly masked network addresses,
                  access and audit events
                </li>
              </ul>

              <h4>Why we use it</h4>

              <ul>
                <li>
                  To let you sign in and give you the right access in each
                  project
                </li>
                <li>
                  To assign, track and review work, and to report on project
                  progress
                </li>
                <li>
                  To keep the service secure, investigate incidents and meet
                  legal obligations
                </li>
              </ul>

              <h4>Your rights</h4>

              <p>
                You can ask to access or correct your data, ask for erasure
                where it applies, withdraw optional consent, and raise a
                grievance.
              </p>

              <h4>Contact and grievances</h4>

              <p>
                Privacy contact: privacy@acmesoft.example
                <br />
                Grievance officer: to be appointed
              </p>
            </Box>
          )}

          {infoDialog === 'terms' && (
            <Box className='auth-notice'>
              <Box className='auth-notice-meta'>
                <span>Version 1.0</span>
                <span className='auth-mock-badge'>Draft</span>
              </Box>

              <h4>Use of PTMS</h4>

              <ul>
                <li>
                  Use PTMS only for company work and only with your own approved
                  account.
                </li>
                <li>
                  Do not upload customer personal data, secrets, passwords or
                  keys into tickets, comments or files.
                </li>
                <li>
                  Access is limited to the projects you are a member of. Do not
                  try to reach other projects’ data.
                </li>
                <li>Activity is logged for security and audit purposes.</li>
                <li>
                  Report suspected security incidents to the service desk
                  straight away.
                </li>
              </ul>
            </Box>
          )}

          {infoDialog === 'support' && (
            <Box>
              <Typography variant='body2' sx={{ mb: 1 }}>
                For sign-in or access problems, contact the IT service desk.
              </Typography>

              <dl className='auth-kv'>
                <dt>Email</dt>
                <dd>servicedesk@acmesoft.example</dd>

                <dt>Hours</dt>
                <dd>Monday to Friday, 09:00–18:00 IST</dd>
              </dl>

              <p className='auth-note-line'>
                Sample contact details for the prototype.
              </p>
            </Box>
          )}
        </DialogContent>

        <DialogActions className='auth-dialog-actions'>
          <Button
            type='button'
            className='auth-secondary-btn'
            onClick={() => setInfoDialog(null)}
          >
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}

export default LoginPage
