import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import {
  Alert,
  Avatar,
  Box,
  Breadcrumbs,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormHelperText,
  IconButton,
  InputAdornment,
  MenuItem,
  Select,
  Snackbar,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material'
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown'
import ArrowDropUpIcon from '@mui/icons-material/ArrowDropUp'
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft'
import ChevronRightIcon from '@mui/icons-material/ChevronRight'
import CloseIcon from '@mui/icons-material/Close'
import EngineeringOutlinedIcon from '@mui/icons-material/EngineeringOutlined'
import InboxOutlinedIcon from '@mui/icons-material/InboxOutlined'
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined'
import NavigateNextIcon from '@mui/icons-material/NavigateNext'
import ReportProblemOutlinedIcon from '@mui/icons-material/ReportProblemOutlined'
import SearchOutlinedIcon from '@mui/icons-material/SearchOutlined'
import UnfoldMoreIcon from '@mui/icons-material/UnfoldMore'
import './privacy.css'

type PrivacyTabKey = 'notice' | 'terms' | 'prefs' | 'request' | 'mine' | 'queue'
type PreferenceKey = 'analytics' | 'photo'
type PreferenceChoice = 'GRANTED' | 'DENIED' | 'WITHDRAWN'
type RequestType = 'ACCESS' | 'CORRECTION' | 'ERASURE' | 'WITHDRAWAL' | 'GRIEVANCE' | 'OTHER'
type RequestStatus =
  | 'RECEIVED'
  | 'IDENTITY_CHECK'
  | 'IN_REVIEW'
  | 'ACTION_REQUIRED'
  | 'COMPLETED'
  | 'REJECTED'
  | 'CLOSED'
type QueueSortKey = 'id' | 'status' | 'receivedAt' | 'dueAt'

interface UserSummary {
  id: string
  name: string
}

interface PreferenceEntry {
  choice: PreferenceChoice
  at: string
  notice: string
}

interface PrivacyRequestRecord {
  id: string
  userId: string
  type: RequestType
  description: string
  status: RequestStatus
  receivedAt: string
  dueAt: string
  assignedTo: string | null
  resolution: string | null
  resolvedAt: string | null
}

interface RequestFormErrors {
  type?: string
  description?: string
}

interface UpdateFormErrors {
  resolution?: string
}

const COMPANY_DOMAIN = 'acmesoft.example'
const CURRENT_USER_ID = 'u1'
const IS_PRIVACY_ADMIN = true
const NOTICE_VERSION = '1.0'
const PAGE_SIZE = 10

const REQUEST_TYPES: Array<{ value: RequestType; label: string }> = [
  { value: 'ACCESS', label: 'Access my data' },
  { value: 'CORRECTION', label: 'Correct my data' },
  { value: 'ERASURE', label: 'Erase my data' },
  { value: 'WITHDRAWAL', label: 'Withdraw consent' },
  { value: 'GRIEVANCE', label: 'Raise a grievance' },
  { value: 'OTHER', label: 'Other' },
]

const REQUEST_TYPE_LABELS: Record<RequestType, string> = {
  ACCESS: 'Access my data',
  CORRECTION: 'Correct my data',
  ERASURE: 'Erase my data',
  WITHDRAWAL: 'Withdraw consent',
  GRIEVANCE: 'Raise a grievance',
  OTHER: 'Other',
}

const QUEUE_STATUSES: RequestStatus[] = [
  'RECEIVED',
  'IDENTITY_CHECK',
  'IN_REVIEW',
  'ACTION_REQUIRED',
  'COMPLETED',
  'REJECTED',
  'CLOSED',
]

const REQUEST_STEPS: RequestStatus[] = ['RECEIVED', 'IDENTITY_CHECK', 'IN_REVIEW', 'COMPLETED']
const TERMINAL_STATUSES: RequestStatus[] = ['COMPLETED', 'REJECTED', 'CLOSED']

const USERS_MAP: Record<string, UserSummary> = {
  u1: { id: 'u1', name: 'Priya Nair' },
  u7: { id: 'u7', name: 'Vikram Singh' },
  u8: { id: 'u8', name: 'Ananya Das' },
}

const AVATAR_HUES = [152, 200, 262, 18, 330, 45, 180, 290, 100, 230]
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

function daysOffsetIso(days: number, hour = 9, minute = 0): string {
  const date = new Date()
  date.setDate(date.getDate() + days)
  date.setHours(hour, minute, 0, 0)
  return date.toISOString()
}

function formatDate(iso: string): string {
  const d = new Date(iso)
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`
}

function formatDateTime(iso: string): string {
  const d = new Date(iso)
  const hh = String(d.getHours()).padStart(2, '0')
  const mm = String(d.getMinutes()).padStart(2, '0')
  return `${formatDate(iso)}, ${hh}:${mm}`
}

function formatStatusLabel(status: string): string {
  return status.replace(/_/g, ' ').toLowerCase()
}

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

function getAvatarColors(id: string): { bgcolor: string; color: string } {
  const hash = [...id].reduce((sum, ch) => sum + ch.charCodeAt(0), 0)
  const hue = AVATAR_HUES[hash % AVATAR_HUES.length]
  return {
    bgcolor: `hsl(${hue} 55% 90%)`,
    color: `hsl(${hue} 60% 28%)`,
  }
}

function buildInitialPreferences(): Record<PreferenceKey, PreferenceEntry> {
  const initialCreatedAt = daysOffsetIso(-420, 9, 0)
  return {
    analytics: { choice: 'DENIED', at: initialCreatedAt, notice: NOTICE_VERSION },
    photo: { choice: 'GRANTED', at: initialCreatedAt, notice: NOTICE_VERSION },
  }
}

function buildInitialRequests(): PrivacyRequestRecord[] {
  return [
    {
      id: 'PR-1002',
      userId: 'u8',
      type: 'CORRECTION',
      description: 'My display name is misspelled in two projects.',
      status: 'IN_REVIEW',
      receivedAt: daysOffsetIso(-3, 10, 0),
      dueAt: daysOffsetIso(27, 10, 0),
      assignedTo: 'u1',
      resolution: null,
      resolvedAt: null,
    },
    {
      id: 'PR-1001',
      userId: 'u7',
      type: 'ACCESS',
      description: 'Please share a copy of the personal data held about me in PTMS.',
      status: 'COMPLETED',
      receivedAt: daysOffsetIso(-40, 10, 0),
      dueAt: daysOffsetIso(-10, 10, 0),
      assignedTo: 'u1',
      resolution: `Export of profile, memberships and activity shared on ${formatDate(daysOffsetIso(-25))}.`,
      resolvedAt: daysOffsetIso(-25, 14, 0),
    },
  ]
}

function Privacy() {
  const [effectiveDate] = useState(() => formatDate(daysOffsetIso(-60)))
  const [renderTimestamp] = useState(() => Date.now())

  const [activeTab, setActiveTab] = useState<PrivacyTabKey>('notice')
  const [preferences, setPreferences] = useState<Record<PreferenceKey, PreferenceEntry>>(() =>
    buildInitialPreferences(),
  )
  const [requests, setRequests] = useState<PrivacyRequestRecord[]>(() => buildInitialRequests())

  const [requestType, setRequestType] = useState<RequestType | ''>('')
  const [requestDescription, setRequestDescription] = useState('')
  const [requestErrors, setRequestErrors] = useState<RequestFormErrors>({})

  const [queueSearch, setQueueSearch] = useState('')
  const [queueSortKey, setQueueSortKey] = useState<QueueSortKey>('receivedAt')
  const [queueSortDir, setQueueSortDir] = useState<1 | -1>(-1)
  const [queuePage, setQueuePage] = useState(0)

  const [editingRequest, setEditingRequest] = useState<PrivacyRequestRecord | null>(null)
  const [updateStatus, setUpdateStatus] = useState<RequestStatus>('RECEIVED')
  const [updateResolution, setUpdateResolution] = useState('')
  const [updateErrors, setUpdateErrors] = useState<UpdateFormErrors>({})

  const [toastMessage, setToastMessage] = useState<string | null>(null)

  const myRequests = useMemo(
    () => requests.filter((req) => req.userId === CURRENT_USER_ID),
    [requests],
  )

  const openQueueCount = useMemo(
    () => requests.filter((req) => !TERMINAL_STATUSES.includes(req.status)).length,
    [requests],
  )

  const filteredQueue = useMemo(() => {
    const query = queueSearch.trim().toLowerCase()
    const list = query
      ? requests.filter((req) => {
          const requester = USERS_MAP[req.userId]?.name ?? ''
          return `${req.id} ${req.type} ${REQUEST_TYPE_LABELS[req.type]} ${requester}`
            .toLowerCase()
            .includes(query)
        })
      : requests

    return [...list].sort((a, b) => {
      const av = a[queueSortKey]
      const bv = b[queueSortKey]
      if (av > bv) return queueSortDir
      if (av < bv) return -queueSortDir
      return 0
    })
  }, [requests, queueSearch, queueSortKey, queueSortDir])

  const totalPages = Math.max(1, Math.ceil(filteredQueue.length / PAGE_SIZE))
  const safeQueuePage = Math.min(queuePage, totalPages - 1)
  const pagedQueue = filteredQueue.slice(
    safeQueuePage * PAGE_SIZE,
    (safeQueuePage + 1) * PAGE_SIZE,
  )
  const rangeStart = filteredQueue.length ? safeQueuePage * PAGE_SIZE + 1 : 0
  const rangeEnd = Math.min(filteredQueue.length, (safeQueuePage + 1) * PAGE_SIZE)

  const handlePreferenceToggle = (key: PreferenceKey, granted: boolean) => {
    setPreferences((prev) => ({
      ...prev,
      [key]: {
        choice: granted ? 'GRANTED' : 'WITHDRAWN',
        at: new Date().toISOString(),
        notice: NOTICE_VERSION,
      },
    }))
    setToastMessage(granted ? 'Preference turned on' : 'Preference withdrawn')
  }

  const handleRequestSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const errors: RequestFormErrors = {}
    const trimmedDesc = requestDescription.trim()

    if (!requestType) {
      errors.type = 'Choose a request type.'
    }
    if (trimmedDesc.length < 10) {
      errors.description = 'Describe your request in at least 10 characters.'
    }

    if (Object.keys(errors).length > 0) {
      setRequestErrors(errors)
      return
    }

    const nextNumber = 1001 + requests.length
    const nowIso = new Date().toISOString()
    const dueIso = new Date(Date.now() + 30 * 864e5).toISOString()
    const created: PrivacyRequestRecord = {
      id: `PR-${nextNumber}`,
      userId: CURRENT_USER_ID,
      type: requestType as RequestType,
      description: trimmedDesc,
      status: 'RECEIVED',
      receivedAt: nowIso,
      dueAt: dueIso,
      assignedTo: null,
      resolution: null,
      resolvedAt: null,
    }

    setRequests((prev) => [created, ...prev])
    setRequestType('')
    setRequestDescription('')
    setRequestErrors({})
    setActiveTab('mine')
    setToastMessage(`Request ${created.id} submitted. You’ll see updates under My requests.`)
  }

  const handleQueueSort = (key: QueueSortKey) => {
    if (queueSortKey === key) {
      setQueueSortDir((prev) => (prev === 1 ? -1 : 1))
    } else {
      setQueueSortKey(key)
      setQueueSortDir(1)
    }
  }

  const renderSortIcon = (key: QueueSortKey) => {
    if (queueSortKey !== key) return <UnfoldMoreIcon className="pv-sort-icon" />
    return queueSortDir === 1 ? (
      <ArrowDropUpIcon className="pv-sort-icon" />
    ) : (
      <ArrowDropDownIcon className="pv-sort-icon" />
    )
  }

  const openUpdateDialog = (req: PrivacyRequestRecord) => {
    setEditingRequest(req)
    setUpdateStatus(req.status)
    setUpdateResolution(req.resolution ?? '')
    setUpdateErrors({})
  }

  const handleUpdateSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!editingRequest) return

    const trimmedResolution = updateResolution.trim()
    if (['COMPLETED', 'REJECTED'].includes(updateStatus) && trimmedResolution.length < 5) {
      setUpdateErrors({ resolution: 'Add a resolution summary for the requester.' })
      return
    }

    const resolvedAt = TERMINAL_STATUSES.includes(updateStatus)
      ? editingRequest.resolvedAt ?? new Date().toISOString()
      : null

    setRequests((prev) =>
      prev.map((item) =>
        item.id === editingRequest.id
          ? {
              ...item,
              status: updateStatus,
              assignedTo: CURRENT_USER_ID,
              resolution: trimmedResolution || item.resolution,
              resolvedAt,
            }
          : item,
      ),
    )

    const updatedId = editingRequest.id
    setEditingRequest(null)
    setToastMessage(`${updatedId} updated. The requester was notified.`)
  }

  const getStepState = (reqStatus: RequestStatus, stepIndex: number): 'done' | 'cur' | '' => {
    if (reqStatus === 'REJECTED') return ''
    if (reqStatus === 'COMPLETED' || reqStatus === 'CLOSED') return 'done'
    const normalizedStatus: RequestStatus =
      reqStatus === 'ACTION_REQUIRED' ? 'IN_REVIEW' : reqStatus
    const currentIndex = REQUEST_STEPS.indexOf(normalizedStatus)
    if (currentIndex > stepIndex) return 'done'
    if (currentIndex === stepIndex) return 'cur'
    return ''
  }

  const tabs: Array<{ key: PrivacyTabKey; label: string; count?: number }> = [
    { key: 'notice', label: 'Privacy notice' },
    { key: 'terms', label: 'Terms' },
    { key: 'prefs', label: 'My preferences' },
    { key: 'request', label: 'Make a request' },
    { key: 'mine', label: 'My requests', count: myRequests.length },
    ...(IS_PRIVACY_ADMIN
      ? [{ key: 'queue' as const, label: 'Request queue', count: openQueueCount }]
      : []),
  ]

  const requestErrorCount = Object.keys(requestErrors).length
  const updateErrorCount = Object.keys(updateErrors).length

  return (
    <Box className="pv-page">
      <Box className="pv-container">
        <Box className="pv-page-head">
          <Breadcrumbs
            aria-label="breadcrumb"
            separator={<NavigateNextIcon fontSize="small" />}
            className="pv-breadcrumbs"
          >
            <Typography component="span" className="pv-crumb-link">
              Home
            </Typography>
            <Typography component="span" className="pv-crumb-current">
              Privacy
            </Typography>
          </Breadcrumbs>

          <Typography component="h1" className="pv-title">
            Privacy
          </Typography>
          <Typography className="pv-subtitle">
            Notice, preferences and requests about your personal data
          </Typography>
        </Box>

        <Box className="pv-tabs" role="tablist" aria-label="Privacy sections">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.key
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`pv-tab ${isActive ? 'is-active' : ''}`}
                onClick={() => setActiveTab(tab.key)}
              >
                <span>{tab.label}</span>
                {tab.count !== undefined && <span className="pv-count">{tab.count}</span>}
              </button>
            )
          })}
        </Box>

        {activeTab === 'notice' && (
          <Box component="section" className="pv-card">
            <Box className="pv-card-header">
              <Typography component="h3" className="pv-card-title">
                Privacy notice
              </Typography>
            </Box>
            <Box className="pv-card-body">
              <Box className="pv-notice">
                <p className="pv-notice-meta">
                  <span>
                    Version {NOTICE_VERSION} · effective {effectiveDate}
                  </span>
                  <span className="pv-draft-badge">Draft for Legal review</span>
                </p>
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
                  <li>
                    To keep the service secure, investigate incidents and meet legal obligations
                  </li>
                </ul>

                <h4>Legal basis</h4>
                <p>
                  Essential processing is needed to provide the service to employees and is{' '}
                  <strong>not</strong> based on consent. The exact legal basis for each purpose is
                  to be confirmed by Legal and HR (open question LQ-04). Optional features you can
                  switch on or off are listed under My preferences.
                </p>

                <h4>How long we keep it</h4>
                <p>
                  Retention periods are being approved (open decision GAP-06). Until then nothing
                  is deleted automatically. Security logs are kept for at least 180 days.
                </p>

                <h4>Who we share it with</h4>
                <p>
                  Google (sign-in) and our cloud hosting provider, which is still being selected
                  (GAP-08). We do not sell personal data.
                </p>

                <h4>Your rights</h4>
                <p>
                  You can ask to access or correct your data, ask for erasure where it applies,
                  withdraw optional consent, and raise a grievance. Use{' '}
                  <strong>Make a request</strong> on this page.
                </p>

                <h4>Contact and grievances</h4>
                <p>
                  Privacy contact: privacy@{COMPANY_DOMAIN}
                  <br />
                  Grievance officer: to be appointed (open decision GAP-12)
                </p>
              </Box>
            </Box>
          </Box>
        )}

        {activeTab === 'terms' && (
          <Box component="section" className="pv-card">
            <Box className="pv-card-header">
              <Typography component="h3" className="pv-card-title">
                Terms of use
              </Typography>
            </Box>
            <Box className="pv-card-body">
              <Box className="pv-notice">
                <p className="pv-notice-meta">
                  <span>Version {NOTICE_VERSION}</span>
                  <span className="pv-draft-badge">Draft</span>
                </p>
                <h4>Use of PTMS</h4>
                <ul>
                  <li>Use PTMS only for company work and only with your own approved account.</li>
                  <li>
                    Do not upload customer personal data, secrets, passwords or keys into tickets,
                    comments or files.
                  </li>
                  <li>
                    Access is limited to the projects you are a member of. Do not try to reach
                    other projects’ data.
                  </li>
                  <li>Activity is logged for security and audit purposes.</li>
                  <li>Report suspected security incidents to the service desk straight away.</li>
                </ul>
              </Box>
            </Box>
          </Box>
        )}

        {activeTab === 'prefs' && (
          <Box component="section" className="pv-card">
            <Box className="pv-card-header">
              <Typography component="h3" className="pv-card-title">
                My preferences
              </Typography>
            </Box>
            <Box className="pv-card-body">
              <Box className="pv-pref">
                <Box>
                  <span className="pv-pref-title">Essential processing</span>
                  <p>
                    Your account, project memberships, tickets and security logs. Needed to run the
                    service, so it cannot be switched off and is not based on consent.
                  </p>
                </Box>
                <span className="pv-tag">Always on</span>
              </Box>

              <Box className="pv-pref">
                <Box>
                  <span className="pv-pref-title">Product-improvement analytics</span>
                  <p>Use my anonymised usage patterns to improve PTMS screens.</p>
                  <small>
                    Your choice: {preferences.analytics.choice.toLowerCase()} ·{' '}
                    {formatDateTime(preferences.analytics.at)} · notice v
                    {preferences.analytics.notice}
                  </small>
                </Box>
                <Switch
                  className="pv-switch"
                  checked={preferences.analytics.choice === 'GRANTED'}
                  onChange={(_, checked) => handlePreferenceToggle('analytics', checked)}
                  slotProps={{ input: { 'aria-label': 'Product-improvement analytics' } }}
                />
              </Box>

              <Box className="pv-pref">
                <Box>
                  <span className="pv-pref-title">Show my Google profile photo</span>
                  <p>Display my photo next to my name. Initials are shown otherwise.</p>
                  <small>
                    Your choice: {preferences.photo.choice.toLowerCase()} ·{' '}
                    {formatDateTime(preferences.photo.at)} · notice v{preferences.photo.notice}
                  </small>
                </Box>
                <Switch
                  className="pv-switch"
                  checked={preferences.photo.choice === 'GRANTED'}
                  onChange={(_, checked) => handlePreferenceToggle('photo', checked)}
                  slotProps={{ input: { 'aria-label': 'Show my Google profile photo' } }}
                />
              </Box>

              <p className="pv-note-line">
                <InfoOutlinedIcon className="pv-note-icon" />
                <span>
                  Each change is recorded with the time and notice version (privacy_preferences).
                  This is not a Consent Manager service (DPDP Rule 4).
                </span>
              </p>
            </Box>
          </Box>
        )}

        {activeTab === 'request' && (
          <Box component="section" className="pv-card">
            <Box className="pv-card-header">
              <Typography component="h3" className="pv-card-title">
                Make a privacy request
              </Typography>
            </Box>
            <Box className="pv-card-body">
              <Box component="form" onSubmit={handleRequestSubmit} noValidate>
                {requestErrorCount > 0 && (
                  <Alert severity="error" className="pv-form-alert">
                    Please fix {requestErrorCount} field{requestErrorCount > 1 ? 's' : ''}{' '}
                    highlighted below.
                  </Alert>
                )}

                <Box className="pv-form-stack">
                  <Box className="pv-type-field">
                    <label htmlFor="pv-req-type" className="pv-field-label">
                      Request type *
                    </label>
                    <FormControl fullWidth size="small" error={Boolean(requestErrors.type)}>
                      <Select
                        id="pv-req-type"
                        displayEmpty
                        value={requestType}
                        onChange={(event) => {
                          setRequestType(event.target.value as RequestType | '')
                          if (requestErrors.type) {
                            setRequestErrors((prev) => ({ ...prev, type: undefined }))
                          }
                        }}
                      >
                        <MenuItem value="">Choose a type…</MenuItem>
                        {REQUEST_TYPES.map((item) => (
                          <MenuItem key={item.value} value={item.value}>
                            {item.label}
                          </MenuItem>
                        ))}
                      </Select>
                      {requestErrors.type && <FormHelperText>{requestErrors.type}</FormHelperText>}
                    </FormControl>
                  </Box>

                  <Box>
                    <label htmlFor="pv-req-desc" className="pv-field-label">
                      Request details *
                    </label>
                    <TextField
                      id="pv-req-desc"
                      multiline
                      minRows={4}
                      fullWidth
                      placeholder="What you need and, for corrections, what is wrong"
                      value={requestDescription}
                      error={Boolean(requestErrors.description)}
                      helperText={requestErrors.description}
                      onChange={(event) => {
                        setRequestDescription(event.target.value)
                        if (requestErrors.description) {
                          setRequestErrors((prev) => ({ ...prev, description: undefined }))
                        }
                      }}
                    />
                  </Box>
                </Box>

                <Box className="pv-form-actions">
                  <Button type="submit" className="pv-btn-primary">
                    Submit request
                  </Button>
                  <span className="pv-form-note">
                    We verify your identity before acting. You can follow progress under My
                    requests.
                  </span>
                </Box>
              </Box>
            </Box>
          </Box>
        )}

        {activeTab === 'mine' && (
          <Box component="section" className="pv-card">
            <Box className="pv-card-header">
              <Typography component="h3" className="pv-card-title">
                My requests
              </Typography>
            </Box>
            <Box className="pv-card-body">
              {myRequests.length > 0 ? (
                <ul className="pv-reqs">
                  {myRequests.map((req) => {
                    const tagModifier =
                      req.status === 'COMPLETED'
                        ? 'is-good'
                        : req.status === 'REJECTED'
                          ? 'is-bad'
                          : ''
                    return (
                      <li key={req.id} className="pv-req">
                        <div className="pv-req-h">
                          <strong>{req.id}</strong>
                          <span>· {REQUEST_TYPE_LABELS[req.type]}</span>
                          <span className={`pv-tag ${tagModifier}`}>
                            {formatStatusLabel(req.status)}
                          </span>
                        </div>
                        <p>{req.description}</p>
                        <ol className="pv-stepper">
                          {REQUEST_STEPS.map((step, index) => {
                            const stepState = getStepState(req.status, index)
                            return (
                              <li
                                key={step}
                                className={stepState ? `is-${stepState}` : undefined}
                              >
                                <span />
                                {formatStatusLabel(step)}
                              </li>
                            )
                          })}
                        </ol>
                        <small>
                          Received {formatDate(req.receivedAt)} · response due by{' '}
                          {formatDate(req.dueAt)}
                          {req.resolution && (
                            <>
                              {' '}
                              · <strong>Resolution:</strong> {req.resolution}
                            </>
                          )}
                        </small>
                      </li>
                    )
                  })}
                </ul>
              ) : (
                <Box className="pv-empty">
                  <InboxOutlinedIcon className="pv-empty-icon" />
                  <Typography component="h6" className="pv-empty-title">
                    You have not made any requests
                  </Typography>
                  <Button
                    type="button"
                    className="pv-btn-primary pv-btn-primary-sm"
                    onClick={() => setActiveTab('request')}
                  >
                    Make a request
                  </Button>
                </Box>
              )}
            </Box>
          </Box>
        )}

        {activeTab === 'queue' && IS_PRIVACY_ADMIN && (
          <Box component="section" className="pv-card">
            <Box className="pv-card-header">
              <Typography component="h3" className="pv-card-title">
                Privacy request queue
              </Typography>
            </Box>
            <Box className="pv-card-body">
              <Box className="pv-dt-tools">
                <TextField
                  size="small"
                  placeholder="Search requests…"
                  value={queueSearch}
                  className="pv-dt-search"
                  onChange={(event) => {
                    setQueueSearch(event.target.value)
                    setQueuePage(0)
                  }}
                  slotProps={{
                    htmlInput: { 'aria-label': 'Search privacy requests' },
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <SearchOutlinedIcon className="pv-search-icon" />
                        </InputAdornment>
                      ),
                    },
                  }}
                />
              </Box>

              {filteredQueue.length === 0 ? (
                <Box className="pv-empty">
                  <SearchOutlinedIcon className="pv-empty-icon" />
                  <Typography component="h6" className="pv-empty-title">
                    No matches
                  </Typography>
                  <Typography className="pv-empty-text">
                    Try a different search query.
                  </Typography>
                </Box>
              ) : (
                <>
                  <Box className="pv-table-wrap">
                    <Table className="pv-table">
                      <TableHead>
                        <TableRow>
                          <TableCell>
                            <button
                              type="button"
                              className={`pv-th-sort ${queueSortKey === 'id' ? 'is-sorted' : ''}`}
                              onClick={() => handleQueueSort('id')}
                            >
                              Request
                              {renderSortIcon('id')}
                            </button>
                          </TableCell>
                          <TableCell>Requester</TableCell>
                          <TableCell>
                            <button
                              type="button"
                              className={`pv-th-sort ${
                                queueSortKey === 'status' ? 'is-sorted' : ''
                              }`}
                              onClick={() => handleQueueSort('status')}
                            >
                              Status
                              {renderSortIcon('status')}
                            </button>
                          </TableCell>
                          <TableCell>
                            <button
                              type="button"
                              className={`pv-th-sort ${
                                queueSortKey === 'receivedAt' ? 'is-sorted' : ''
                              }`}
                              onClick={() => handleQueueSort('receivedAt')}
                            >
                              Received
                              {renderSortIcon('receivedAt')}
                            </button>
                          </TableCell>
                          <TableCell>
                            <button
                              type="button"
                              className={`pv-th-sort ${
                                queueSortKey === 'dueAt' ? 'is-sorted' : ''
                              }`}
                              onClick={() => handleQueueSort('dueAt')}
                            >
                              Due
                              {renderSortIcon('dueAt')}
                            </button>
                          </TableCell>
                          <TableCell align="right" aria-label="Actions" />
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {pagedQueue.map((req) => {
                          const requester = USERS_MAP[req.userId] ?? {
                            id: req.userId,
                            name: 'Employee',
                          }
                          const isOverdue =
                            new Date(req.dueAt).getTime() < renderTimestamp && !req.resolvedAt
                          const tagClass =
                            req.status === 'COMPLETED'
                              ? 'is-good'
                              : req.status === 'REJECTED'
                                ? 'is-bad'
                                : ''

                          return (
                            <TableRow key={req.id}>
                              <TableCell>
                                <span className="pv-req-id">{req.id}</span>
                                <span className="pv-req-type">
                                  {REQUEST_TYPE_LABELS[req.type]}
                                </span>
                              </TableCell>
                              <TableCell>
                                <span className="pv-person">
                                  <Avatar
                                    className="pv-avatar"
                                    sx={getAvatarColors(requester.id)}
                                  >
                                    {getInitials(requester.name)}
                                  </Avatar>
                                  <span>{requester.name}</span>
                                </span>
                              </TableCell>
                              <TableCell>
                                <span className={`pv-tag ${tagClass}`}>
                                  {formatStatusLabel(req.status)}
                                </span>
                              </TableCell>
                              <TableCell>
                                <span className="pv-cell-muted">
                                  {formatDate(req.receivedAt)}
                                </span>
                              </TableCell>
                              <TableCell>
                                <span className={isOverdue ? 'pv-due-overdue' : 'pv-cell-muted'}>
                                  {formatDate(req.dueAt)}
                                </span>
                              </TableCell>
                              <TableCell className="pv-cell-actions">
                                <Button
                                  type="button"
                                  className="pv-btn-outline-primary"
                                  onClick={() => openUpdateDialog(req)}
                                >
                                  Update
                                </Button>
                              </TableCell>
                            </TableRow>
                          )
                        })}
                      </TableBody>
                    </Table>
                  </Box>

                  <Box className="pv-dt-foot">
                    <span>
                      {rangeStart}–{rangeEnd} of {filteredQueue.length}
                    </span>
                    {totalPages > 1 && (
                      <Box className="pv-pager">
                        <button
                          type="button"
                          className="pv-pager-btn"
                          disabled={safeQueuePage === 0}
                          aria-label="Previous page"
                          onClick={() => setQueuePage((prev) => Math.max(0, prev - 1))}
                        >
                          <ChevronLeftIcon fontSize="small" />
                        </button>
                        <span className="pv-pager-info">
                          Page {safeQueuePage + 1} / {totalPages}
                        </span>
                        <button
                          type="button"
                          className="pv-pager-btn"
                          disabled={safeQueuePage >= totalPages - 1}
                          aria-label="Next page"
                          onClick={() =>
                            setQueuePage((prev) => Math.min(totalPages - 1, prev + 1))
                          }
                        >
                          <ChevronRightIcon fontSize="small" />
                        </button>
                      </Box>
                    )}
                  </Box>
                </>
              )}

              <p className="pv-note-line">
                <ReportProblemOutlinedIcon className="pv-note-icon" />
                <span>
                  Who owns privacy requests and grievances is still open (GAP-12). Statutory
                  response clocks depend on the legal applicability review.
                </span>
              </p>
            </Box>
          </Box>
        )}

        <Box className="pv-proto-note" role="note">
          <EngineeringOutlinedIcon className="pv-proto-icon" />
          <span>
            <strong>Prototype:</strong> this section shows the intended flows only. It does not
            make the system legally compliant; the privacy notice, legal bases and retention rules
            need Legal approval and backend implementation.
          </span>
        </Box>
      </Box>

      {/* Update Privacy Request Dialog */}
      <Dialog
        open={editingRequest !== null}
        onClose={() => setEditingRequest(null)}
        fullWidth
        maxWidth="xs"
        className="pv-dialog"
        aria-labelledby="pv-update-title"
        slotProps={{ paper: { className: 'pv-dialog-paper' } }}
      >
        <Box component="form" onSubmit={handleUpdateSubmit} noValidate>
          <DialogTitle id="pv-update-title" className="pv-dialog-title">
            <span>Update {editingRequest?.id}</span>
            <IconButton aria-label="Close" size="small" onClick={() => setEditingRequest(null)}>
              <CloseIcon fontSize="small" />
            </IconButton>
          </DialogTitle>

          <DialogContent className="pv-dialog-content">
            {updateErrorCount > 0 && (
              <Alert severity="error" className="pv-form-alert">
                Please fix {updateErrorCount} field{updateErrorCount > 1 ? 's' : ''} highlighted
                below.
              </Alert>
            )}

            {editingRequest && (
              <>
                <p className="pv-dialog-meta">
                  {USERS_MAP[editingRequest.userId]?.name ?? 'Employee'} ·{' '}
                  {REQUEST_TYPE_LABELS[editingRequest.type]}
                </p>
                <p className="pv-dialog-desc">{editingRequest.description}</p>
              </>
            )}

            <Box className="pv-dialog-stack">
              <Box>
                <label htmlFor="pv-up-status" className="pv-field-label">
                  Status *
                </label>
                <FormControl fullWidth size="small">
                  <Select
                    id="pv-up-status"
                    value={updateStatus}
                    onChange={(event) => setUpdateStatus(event.target.value as RequestStatus)}
                  >
                    {QUEUE_STATUSES.map((status) => (
                      <MenuItem key={status} value={status}>
                        {formatStatusLabel(status)}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Box>

              <Box>
                <label htmlFor="pv-up-resolution" className="pv-field-label">
                  Resolution summary
                </label>
                <TextField
                  id="pv-up-resolution"
                  multiline
                  minRows={3}
                  fullWidth
                  value={updateResolution}
                  error={Boolean(updateErrors.resolution)}
                  helperText={updateErrors.resolution}
                  onChange={(event) => {
                    setUpdateResolution(event.target.value)
                    if (updateErrors.resolution) setUpdateErrors({})
                  }}
                />
              </Box>
            </Box>
          </DialogContent>

          <DialogActions className="pv-dialog-actions">
            <Button
              type="button"
              className="pv-btn-light"
              onClick={() => setEditingRequest(null)}
            >
              Cancel
            </Button>
            <Button type="submit" className="pv-btn-primary">
              Save
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      <Snackbar
        open={toastMessage !== null}
        autoHideDuration={4000}
        onClose={() => setToastMessage(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          severity="success"
          variant="filled"
          onClose={() => setToastMessage(null)}
          sx={{ width: '100%' }}
        >
          {toastMessage}
        </Alert>
      </Snackbar>
    </Box>
  )
}

export default Privacy
