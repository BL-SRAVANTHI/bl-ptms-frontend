import { useState } from 'react'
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
  Typography,
} from '@mui/material'
import AccountTreeOutlinedIcon from '@mui/icons-material/AccountTreeOutlined'
import AutorenewOutlinedIcon from '@mui/icons-material/AutorenewOutlined'
import BlockOutlinedIcon from '@mui/icons-material/BlockOutlined'
import CloseIcon from '@mui/icons-material/Close'
import ConfirmationNumberOutlinedIcon from '@mui/icons-material/ConfirmationNumberOutlined'
import HistoryOutlinedIcon from '@mui/icons-material/HistoryOutlined'
import HourglassEmptyOutlinedIcon from '@mui/icons-material/HourglassEmptyOutlined'
import WarningAmberOutlinedIcon from '@mui/icons-material/WarningAmberOutlined'
import './LoginPage.css'

export type AuthUserStatus = 'ACTIVE' | 'PENDING' | 'DEACTIVATED' | 'SUSPENDED'

export interface AuthUser {
  id: string
  name: string
  email: string
  title: string
  status: AuthUserStatus
  roleSummary: string
  avatarUrl?: string
}

export interface LoginPageProps {
  onLoginSuccess?: (user: AuthUser) => void
  initialScreen?: 'login' | 'pending' | 'denied'
  initialEmail?: string
  deniedReason?: 'domain' | 'inactive'
}

type AuthScreen = 'login' | 'pending' | 'denied'
type InfoDialog = 'notice' | 'terms' | 'support' | null

const COMPANY_DOMAIN = 'acmesoft.example'

const GOOGLE_CLIENT_ID = (import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined)?.trim() ?? ''
const GOOGLE_AUTH_URL = (import.meta.env.VITE_GOOGLE_AUTH_URL as string | undefined)?.trim() ?? ''
const HAS_GOOGLE_AUTH_CONFIG = Boolean(GOOGLE_AUTH_URL || GOOGLE_CLIENT_ID)

const WORKFLOW_STEPS = ['Open', 'Assigned', 'In progress', 'Review', 'QA', 'Done']

function GoogleLogo() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M24 9.5c3.5 0 6.6 1.2 9 3.5l6.7-6.7C35.6 2.4 30.2 0 24 0 14.6 0 6.6 5.4 2.7 13.2l7.8 6.1C12.4 13.6 17.7 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4 7.1-10 7.1-17.5z"
      />
      <path
        fill="#FBBC05"
        d="M10.5 28.7A14.5 14.5 0 0 1 9.5 24c0-1.6.3-3.2.8-4.7l-7.8-6.1A24 24 0 0 0 0 24c0 3.9.9 7.5 2.6 10.8l7.9-6.1z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.9 2.3-8.4 2.3-6.3 0-11.6-4.2-13.5-9.9l-7.9 6.1C6.5 42.6 14.6 48 24 48z"
      />
    </svg>
  )
}

function LoginPage({
  initialScreen = 'login',
  initialEmail = '',
  deniedReason = 'inactive',
}: LoginPageProps) {
  const [screen, setScreen] = useState<AuthScreen>(initialScreen)
  const [pendingEmail, setPendingEmail] = useState<string>(initialEmail)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [accessRequested, setAccessRequested] = useState(false)

  const [requestDialogOpen, setRequestDialogOpen] = useState(false)
  const [requestNote, setRequestNote] = useState('')
  const [infoDialog, setInfoDialog] = useState<InfoDialog>(null)


  const resetToLogin = () => {
    setScreen('login')
    setPendingEmail('')
    setErrorMessage(null)
    setAccessRequested(false)
  }



  const handleContinueWithGoogle = () => {
    console.log("Signin successfull")
  }

  const handleSendAccessRequest = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setRequestDialogOpen(false)
    setRequestNote('')
    setAccessRequested(true)
  }

  const configNotice = HAS_GOOGLE_AUTH_CONFIG ? null : (
    <Box className="auth-proto" role="note">
      <WarningAmberOutlinedIcon className="auth-proto-icon" />
      <span>
        <strong>Setup required.</strong> Set <code>VITE_GOOGLE_CLIENT_ID</code> (or{' '}
        <code>VITE_GOOGLE_AUTH_URL</code>) in <code>.env.local</code> and restart{' '}
        <code>npm run dev</code> to open Google’s real account chooser.
      </span>
    </Box>
  )

  const footerLinks = (
    <Box className="auth-links" component="footer">
      <Link
        component="button"
        type="button"
        className="auth-footer-link"
        onClick={() => setInfoDialog('notice')}
      >
        Privacy notice
      </Link>
      <span aria-hidden="true">·</span>
      <Link
        component="button"
        type="button"
        className="auth-footer-link"
        onClick={() => setInfoDialog('terms')}
      >
        Terms
      </Link>
      <span aria-hidden="true">·</span>
      <Link
        component="button"
        type="button"
        className="auth-footer-link"
        onClick={() => setInfoDialog('support')}
      >
        Support
      </Link>
    </Box>
  )

  return (
    <Box className="auth-wrap">
      <Box className="auth-art" component="section" aria-label="About PTMS">
        <Box className="auth-brand">
          <Box className="auth-logo" aria-hidden="true">
            <ConfirmationNumberOutlinedIcon fontSize="small" />
          </Box>
          <span>PTMS</span>
        </Box>

        <Typography component="h2" className="auth-headline">
          Projects, tickets and QA in one place.
        </Typography>

        <Box component="ul" className="auth-features">
          <li>
            <AccountTreeOutlinedIcon className="auth-feature-icon" aria-hidden="true" />
            <span>A different role in each project</span>
          </li>
          <li>
            <AutorenewOutlinedIcon className="auth-feature-icon" aria-hidden="true" />
            <span>One workflow from assignment to QA and done</span>
          </li>
          <li>
            <HistoryOutlinedIcon className="auth-feature-icon" aria-hidden="true" />
            <span>Every change recorded in the ticket history</span>
          </li>
        </Box>

        <Box className="auth-flow" aria-hidden="true">
          {WORKFLOW_STEPS.map((label, index) => (
            <Box
              component="span"
              key={label}
              className="auth-flow-step"
              style={{ '--i': index } as CSSProperties}
            >
              {label}
            </Box>
          ))}
        </Box>
      </Box>

      <Box className="auth-card" component="main">
        <Box className="auth-in">
          {screen === 'login' && (
            <>
              <Typography component="h1" className="auth-title">
                Welcome back
              </Typography>
              <Typography className="auth-lead">
                Sign in with your approved work account.
              </Typography>

              {errorMessage && (
                <Alert severity="error" className="auth-error-alert">
                  {errorMessage}
                </Alert>
              )}

              <Button
                variant="outlined"
                fullWidth
                className="auth-google-btn"
                startIcon={
                  <GoogleLogo />
                }
                onClick={handleContinueWithGoogle}
              >
                {'Continue with Google'}
              </Button>

              <Typography className="auth-hint">
                Google authentication confirms who you are. It does not grant project roles; an
                administrator activates your account and managers add you to projects.
              </Typography>

              {configNotice}
              {footerLinks}
            </>
          )}

          {screen === 'pending' && (
            <>
              <Box className="auth-status-icon is-amber" aria-hidden="true">
                <HourglassEmptyOutlinedIcon fontSize="medium" />
              </Box>
              <Typography component="h1" className="auth-title">
                Your account is waiting for approval
              </Typography>
              {pendingEmail && (
                <Typography className="auth-body-copy">
                  Signed in as <strong>{pendingEmail}</strong>
                </Typography>
              )}

              <Box className="auth-pend-box">
                <span className="auth-pend-chip">Pending approval</span>
                <ol>
                  <li className="is-done">Google confirmed your identity</li>
                  <li>An administrator activates your account</li>
                  <li>A manager adds you to your projects with a role</li>
                </ol>
              </Box>

              {accessRequested ? (
                <Alert severity="success" className="auth-success-alert">
                  Request sent. Administrators have been notified.
                </Alert>
              ) : (
                <Button
                  variant="contained"
                  fullWidth
                  className="auth-primary-btn"
                  onClick={() => setRequestDialogOpen(true)}
                >
                  Request access
                </Button>
              )}

              <Button variant="text" fullWidth className="auth-link-btn" onClick={resetToLogin}>
                Use a different account
              </Button>

              {footerLinks}
            </>
          )}

          {screen === 'denied' && (
            <>
              <Box className="auth-status-icon is-red" aria-hidden="true">
                <BlockOutlinedIcon fontSize="medium" />
              </Box>
              <Typography component="h1" className="auth-title">
                Access not available
              </Typography>
              <Typography className="auth-body-copy">
                {deniedReason === 'domain'
                  ? 'This Google account isn’t approved for this application. Sign in with your work account.'
                  : 'Your account isn’t active. If you think this is a mistake, contact your administrator.'}
              </Typography>
              <Typography className="auth-hint">
                For security, this message does not say whether an account or project exists.
              </Typography>

              <Button
                variant="contained"
                fullWidth
                className="auth-primary-btn"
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
        maxWidth="xs"
        className="auth-dialog"
        aria-labelledby="request-access-title"
        slotProps={{ paper: { className: 'auth-dialog-paper' } }}
      >
        <Box component="form" onSubmit={handleSendAccessRequest}>
          <DialogTitle id="request-access-title" className="auth-dialog-title">
            <span>Request access</span>
            <IconButton
              aria-label="Close"
              onClick={() => setRequestDialogOpen(false)}
              size="small"
            >
              <CloseIcon fontSize="small" />
            </IconButton>
          </DialogTitle>

          <DialogContent className="auth-dialog-content">
            <label htmlFor="request-access-note" className="auth-field-label">
              Note for the administrator
            </label>
            <TextField
              id="request-access-note"
              multiline
              minRows={3}
              fullWidth
              placeholder="Your team, manager, and the projects you need"
              value={requestNote}
              onChange={(event) => setRequestNote(event.target.value)}
            />
          </DialogContent>

          <DialogActions className="auth-dialog-actions">
            <Button
              type="button"
              className="auth-secondary-btn"
              onClick={() => setRequestDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="contained" className="auth-dialog-primary-btn">
              Send request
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
        className="auth-dialog"
        aria-labelledby="auth-info-title"
        slotProps={{ paper: { className: 'auth-dialog-paper' } }}
      >
        <DialogTitle id="auth-info-title" className="auth-dialog-title">
          <span>
            {infoDialog === 'notice' && 'Privacy notice'}
            {infoDialog === 'terms' && 'Terms of use'}
            {infoDialog === 'support' && 'Support'}
          </span>
          <IconButton aria-label="Close" onClick={() => setInfoDialog(null)} size="small">
            <CloseIcon fontSize="small" />
          </IconButton>
        </DialogTitle>

        <DialogContent className="auth-dialog-content">
          {infoDialog === 'notice' && (
            <Box className="auth-notice">
              <Box className="auth-notice-meta">
                <span>Version 1.0</span>
                <span className="auth-mock-badge">Draft for Legal review</span>
              </Box>
              <h4>Who we are</h4>
              <p>
                PTMS is an internal tool operated by Acme Software for managing projects, tickets
                and quality checks.
              </p>
              <h4>What personal data we use</h4>
              <ul>
                <li>
                  Identity: name, work email, Google account identifier, profile photo (optional)
                </li>
                <li>
                  Work data: project memberships and roles, tickets, comments, attachments and
                  their history
                </li>
                <li>
                  Security data: sign-in times, partly masked network addresses, access and audit
                  events
                </li>
              </ul>
              <h4>Why we use it</h4>
              <ul>
                <li>To let you sign in and give you the right access in each project</li>
                <li>To assign, track and review work, and to report on project progress</li>
                <li>To keep the service secure, investigate incidents and meet legal obligations</li>
              </ul>
              <h4>Your rights</h4>
              <p>
                You can ask to access or correct your data, ask for erasure where it applies,
                withdraw optional consent, and raise a grievance.
              </p>
              <h4>Contact and grievances</h4>
              <p>
                Privacy contact: privacy@{COMPANY_DOMAIN}
                <br />
                Grievance officer: to be appointed
              </p>
            </Box>
          )}

          {infoDialog === 'terms' && (
            <Box className="auth-notice">
              <Box className="auth-notice-meta">
                <span>Version 1.0</span>
                <span className="auth-mock-badge">Draft</span>
              </Box>
              <h4>Use of PTMS</h4>
              <ul>
                <li>Use PTMS only for company work and only with your own approved account.</li>
                <li>
                  Do not upload customer personal data, secrets, passwords or keys into tickets,
                  comments or files.
                </li>
                <li>
                  Access is limited to the projects you are a member of. Do not try to reach other
                  projects’ data.
                </li>
                <li>Activity is logged for security and audit purposes.</li>
                <li>Report suspected security incidents to the service desk straight away.</li>
              </ul>
            </Box>
          )}

          {infoDialog === 'support' && (
            <Box>
              <Typography variant="body2" sx={{ mb: 1 }}>
                For sign-in or access problems, contact the IT service desk.
              </Typography>
              <dl className="auth-kv">
                <dt>Email</dt>
                <dd>servicedesk@{COMPANY_DOMAIN}</dd>
                <dt>Hours</dt>
                <dd>Monday to Friday, 09:00–18:00 IST</dd>
              </dl>
              <p className="auth-note-line">Sample contact details for the prototype.</p>
            </Box>
          )}
        </DialogContent>

        <DialogActions className="auth-dialog-actions">
          <Button
            type="button"
            className="auth-secondary-btn"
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
