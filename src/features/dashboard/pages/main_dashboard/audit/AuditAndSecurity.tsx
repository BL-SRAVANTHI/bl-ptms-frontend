import { useMemo, useState } from 'react'
import {
  Alert,
  Avatar,
  Box,
  Breadcrumbs,
  FormControl,
  InputAdornment,
  MenuItem,
  Select,
  Snackbar,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography
} from '@mui/material'
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown'
import ArrowDropUpIcon from '@mui/icons-material/ArrowDropUp'
import ArticleOutlinedIcon from '@mui/icons-material/ArticleOutlined'
import BlockOutlinedIcon from '@mui/icons-material/BlockOutlined'
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft'
import ChevronRightIcon from '@mui/icons-material/ChevronRight'
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined'
import GppMaybeOutlinedIcon from '@mui/icons-material/GppMaybeOutlined'
import HighlightOffOutlinedIcon from '@mui/icons-material/HighlightOffOutlined'
import LockOutlinedIcon from '@mui/icons-material/LockOutlined'
import NavigateNextIcon from '@mui/icons-material/NavigateNext'
import SearchOutlinedIcon from '@mui/icons-material/SearchOutlined'
import UnfoldMoreIcon from '@mui/icons-material/UnfoldMore'
import './AuditAndSecurity.css'

type ActivityFilter =
  | 'all'
  | 'user'
  | 'role'
  | 'access'
  | 'assign'
  | 'security'
  | 'privacy'
type AuditOutcome = 'SUCCESS' | 'DENIED' | 'FAILURE'
type AuditSortKey = 'at' | 'actor' | 'action' | 'outcome'

interface UserSummary {
  id: string
  name: string
}

interface ProjectSummary {
  id: string
  code: string
  name: string
}

interface AuditEventRecord {
  id: string
  at: string
  actor: string | null
  action: string
  targetType: string
  target: string
  outcome: AuditOutcome
  projectId: string | null
  detail: string
  ip: string
}

const COMPANY_DOMAIN = 'acmesoft.example'
const PAGE_SIZE = 15

const STATIC_USERS: UserSummary[] = [
  { id: 'u1', name: 'Priya Nair' },
  { id: 'u2', name: 'Arjun Mehta' },
  { id: 'u3', name: 'Kavya Iyer' },
  { id: 'u4', name: 'Rahul Shah' },
  { id: 'u5', name: 'Sneha Reddy' },
  { id: 'u6', name: 'Meera Pillai' },
  { id: 'u7', name: 'Vikram Singh' },
  { id: 'u8', name: 'Ananya Das' },
  { id: 'u9', name: 'Karthik Raman' },
  { id: 'u10', name: 'Divya Menon' },
  { id: 'u11', name: 'Farhan Qureshi' },
  { id: 'u12', name: 'Lakshmi Krishnan' },
  { id: 'u13', name: 'Nikhil Joshi' },
  { id: 'u14', name: 'Suresh Babu' }
]

const STATIC_PROJECTS: ProjectSummary[] = [
  { id: 'p1', code: 'ATL', name: 'Project Atlas' },
  { id: 'p2', code: 'ORN', name: 'Project Orion' },
  { id: 'p3', code: 'NVA', name: 'Project Nova' },
  { id: 'p4', code: 'HLX', name: 'Project Helix' }
]

const ACTIVITY_TYPES: Array<{ value: ActivityFilter; label: string }> = [
  { value: 'all', label: 'All activity' },
  { value: 'user', label: 'User activity' },
  { value: 'role', label: 'Role changes' },
  { value: 'access', label: 'Project access changes' },
  { value: 'assign', label: 'Ticket assignment' },
  { value: 'security', label: 'Security events' },
  { value: 'privacy', label: 'Privacy' }
]

const AVATAR_HUES = [152, 200, 262, 18, 330, 45, 180, 290, 100, 230]
const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec'
]

function ymdOf (date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(
    2,
    '0'
  )}-${String(date.getDate()).padStart(2, '0')}`
}

function agoYmd (daysAgo: number): string {
  const date = new Date()
  date.setDate(date.getDate() - daysAgo)
  return ymdOf(date)
}

function offsetIso (daysOffset: number, hour = 9, minute = 0): string {
  const date = new Date()
  date.setDate(date.getDate() + daysOffset)
  date.setHours(hour, minute, 0, 0)
  return date.toISOString()
}

function formatDateTime (iso: string): string {
  const d = new Date(iso)
  const hh = String(d.getHours()).padStart(2, '0')
  const mm = String(d.getMinutes()).padStart(2, '0')
  return `${d.getDate()} ${
    MONTHS[d.getMonth()]
  } ${d.getFullYear()}, ${hh}:${mm}`
}

function getInitials (name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .map(part => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

function getAvatarColors (id: string): { bgcolor: string; color: string } {
  const hash = [...id].reduce((sum, ch) => sum + ch.charCodeAt(0), 0)
  const hue = AVATAR_HUES[hash % AVATAR_HUES.length]
  return {
    bgcolor: `hsl(${hue} 55% 90%)`,
    color: `hsl(${hue} 60% 28%)`
  }
}

function matchesActivity (
  event: AuditEventRecord,
  type: ActivityFilter
): boolean {
  switch (type) {
    case 'all':
      return true
    case 'user':
      return /LOGIN|LOGOUT|SESSION|ACCESS_REQUESTED|ACCOUNT_PENDING|DEMO_SWITCH|USER_/.test(
        event.action
      )
    case 'role':
      return event.action === 'ROLE_CHANGED'
    case 'access':
      return /MEMBER_|PROJECT_/.test(event.action)
    case 'assign':
      return /TICKET_(RE)?ASSIGNED/.test(event.action)
    case 'security':
      return (
        event.outcome === 'DENIED' ||
        event.outcome === 'FAILURE' ||
        /INVALID|DENIED|FAILED|EXPIRED/.test(event.action)
      )
    case 'privacy':
      return /PRIVACY/.test(event.action)
  }
}

function buildInitialAuditEvents (): AuditEventRecord[] {
  const events: AuditEventRecord[] = []
  const add = (
    daysOffset: number,
    hour: number,
    actor: string | null,
    action: string,
    targetType: string,
    target: string,
    outcome: AuditOutcome,
    projectId: string | null,
    detail: string
  ) => {
    const idx = events.length
    events.push({
      id: `l-${idx + 1}`,
      at: offsetIso(daysOffset, hour, (idx * 7) % 60),
      actor,
      action,
      targetType,
      target,
      outcome,
      projectId,
      detail,
      ip: `10.24.${10 + (idx % 40)}.x`
    })
  }

  const logins: Array<[string, string, number]> = [
    ['u1', 'priya.nair', -1],
    ['u2', 'arjun.mehta', -1],
    ['u4', 'rahul.shah', -1],
    ['u6', 'meera.pillai', -1],
    ['u5', 'sneha.reddy', -1],
    ['u3', 'kavya.iyer', -1],
    ['u7', 'vikram.singh', -1],
    ['u9', 'karthik.raman', -1],
    ['u12', 'lakshmi.krishnan', -1],
    ['u8', 'ananya.das', -2],
    ['u11', 'farhan.qureshi', -2],
    ['u10', 'divya.menon', -3],
    ['u14', 'suresh.babu', -45]
  ]

  logins.forEach(([uid, handle, offset]) => {
    add(
      offset,
      9,
      uid,
      'LOGIN',
      'Session',
      `${handle}@${COMPANY_DOMAIN}`,
      'SUCCESS',
      null,
      'Google OIDC sign-in'
    )
  })

  add(
    -1,
    18,
    'u13',
    'ACCOUNT_PENDING',
    'User',
    `nikhil.joshi@${COMPANY_DOMAIN}`,
    'SUCCESS',
    null,
    'First sign-in; awaiting activation'
  )
  add(
    -3,
    14,
    'u8',
    'PRIVACY_REQUEST_SUBMITTED',
    'PrivacyRequest',
    'PR-1002',
    'SUCCESS',
    null,
    'CORRECTION'
  )
  add(
    -4,
    16,
    'u7',
    'ACCESS_DENIED',
    'Ticket',
    'NVA-306',
    'DENIED',
    'p3',
    'Not a member of the ticket’s project'
  )
  add(
    -5,
    10,
    'u5',
    'PROJECT_UPDATED',
    'Project',
    'ATL',
    'SUCCESS',
    'p1',
    'Expected completion date changed'
  )
  add(
    -5,
    10,
    'u3',
    'PROJECT_CREATED',
    'Project',
    'HLX',
    'SUCCESS',
    'p4',
    'Project Helix created'
  )
  add(
    -6,
    8,
    null,
    'LOGIN_FAILED',
    'Session',
    'unknown.person@gmail.example',
    'FAILURE',
    null,
    'Domain not on allow-list'
  )
  add(
    -30,
    15,
    'u2',
    'ROLE_CHANGED',
    'Membership',
    'Karthik Raman → Project Atlas',
    'SUCCESS',
    'p1',
    'DEVELOPER → TESTER'
  )
  add(
    -45,
    11,
    'u1',
    'USER_DEACTIVATED',
    'User',
    `suresh.babu@${COMPANY_DOMAIN}`,
    'SUCCESS',
    null,
    'Left the organisation'
  )
  add(
    -46,
    11,
    'u1',
    'MEMBER_REMOVED',
    'Membership',
    'Suresh Babu → Project Atlas',
    'SUCCESS',
    'p1',
    'Role DEVELOPER ended'
  )
  add(
    -70,
    12,
    'u1',
    'MEMBER_ADDED',
    'Membership',
    'Rahul Shah → Project Orion',
    'SUCCESS',
    'p2',
    'Role LEAD'
  )
  add(
    -90,
    12,
    'u3',
    'MEMBER_ADDED',
    'Membership',
    'Rahul Shah → Project Nova',
    'SUCCESS',
    'p3',
    'Role TESTER'
  )

  const ticketAssignments: Array<[number, string, string, string, string]> = [
    [-3, 'u5', 'ATL-110', 'p1', 'Assigned to Ananya Das'],
    [-4, 'u4', 'ORN-205', 'p2', 'Assigned to Lakshmi Krishnan'],
    [-7, 'u4', 'ORN-203', 'p2', 'Assigned to Divya Menon'],
    [-8, 'u5', 'ATL-111', 'p1', 'Assigned to Rahul Shah'],
    [-9, 'u5', 'ATL-106', 'p1', 'Assigned to Ananya Das'],
    [-9, 'u11', 'NVA-305', 'p3', 'Assigned to Lakshmi Krishnan'],
    [-10, 'u11', 'NVA-308', 'p3', 'Assigned to Lakshmi Krishnan'],
    [-11, 'u5', 'ATL-104', 'p1', 'Assigned to Rahul Shah'],
    [-12, 'u11', 'NVA-304', 'p3', 'Assigned to Ananya Das'],
    [-14, 'u5', 'ATL-105', 'p1', 'Assigned to Vikram Singh'],
    [-15, 'u4', 'ORN-202', 'p2', 'Assigned to Lakshmi Krishnan'],
    [-18, 'u4', 'ORN-209', 'p2', 'Assigned to Vikram Singh']
  ]

  ticketAssignments.forEach(([offset, actor, ticketNum, pid, detail]) => {
    add(
      offset,
      12,
      actor,
      'TICKET_ASSIGNED',
      'Ticket',
      ticketNum,
      'SUCCESS',
      pid,
      detail
    )
  })

  return events.sort((a, b) => b.at.localeCompare(a.at))
}

function AuditAndSecurity () {
  const [events] = useState<AuditEventRecord[]>(() => buildInitialAuditEvents())
  const [defaultFrom] = useState(() => agoYmd(90))
  const [defaultTo] = useState(() => agoYmd(0))
  const [window30Start] = useState(() => agoYmd(30))

  const [activityType, setActivityType] = useState<ActivityFilter>('all')
  const [userFilter, setUserFilter] = useState('')
  const [projectFilter, setProjectFilter] = useState('')
  const [fromDate, setFromDate] = useState(defaultFrom)
  const [toDate, setToDate] = useState(defaultTo)
  const [searchQuery, setSearchQuery] = useState('')

  const [sortKey, setSortKey] = useState<AuditSortKey>('at')
  const [sortDir, setSortDir] = useState<1 | -1>(-1)
  const [page, setPage] = useState(0)

  const [warningToast, setWarningToast] = useState<string | null>(null)

  const userById = useMemo(
    () => new Map(STATIC_USERS.map(user => [user.id, user])),
    []
  )

  const projectById = useMemo(
    () => new Map(STATIC_PROJECTS.map(project => [project.id, project])),
    []
  )

  const actorOptions = useMemo(() => {
    const actorIds = new Set(
      events.map(e => e.actor).filter(Boolean) as string[]
    )
    return [...actorIds]
      .map(id => userById.get(id))
      .filter((u): u is UserSummary => Boolean(u))
      .sort((a, b) => a.name.localeCompare(b.name))
  }, [events, userById])

  const filteredEvents = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()

    const list = events.filter(event => {
      if (!matchesActivity(event, activityType)) return false
      if (userFilter && event.actor !== userFilter) return false
      if (projectFilter && event.projectId !== projectFilter) return false

      const eventDay = ymdOf(new Date(event.at))
      if (eventDay < fromDate || eventDay > toDate) return false

      if (query) {
        const actorName = event.actor
          ? userById.get(event.actor)?.name ?? ''
          : ''
        const haystack =
          `${event.action} ${event.target} ${event.detail} ${actorName}`.toLowerCase()
        if (!haystack.includes(query)) return false
      }

      return true
    })

    return [...list].sort((a, b) => {
      const av =
        sortKey === 'actor'
          ? (a.actor ? userById.get(a.actor)?.name ?? '' : '').toLowerCase()
          : a[sortKey].toLowerCase()
      const bv =
        sortKey === 'actor'
          ? (b.actor ? userById.get(b.actor)?.name ?? '' : '').toLowerCase()
          : b[sortKey].toLowerCase()

      if (av > bv) return sortDir
      if (av < bv) return -sortDir
      return 0
    })
  }, [
    events,
    activityType,
    userFilter,
    projectFilter,
    fromDate,
    toDate,
    searchQuery,
    sortKey,
    sortDir,
    userById
  ])

  const security30d = useMemo(
    () =>
      events.filter(event => {
        const eventDay = ymdOf(new Date(event.at))
        return (
          matchesActivity(event, 'security') &&
          eventDay >= window30Start &&
          eventDay <= defaultTo
        )
      }),
    [events, window30Start, defaultTo]
  )

  const accessDenied30dCount = useMemo(
    () => security30d.filter(event => event.outcome === 'DENIED').length,
    [security30d]
  )

  const failedSignIns30dCount = useMemo(
    () => security30d.filter(event => event.action === 'LOGIN_FAILED').length,
    [security30d]
  )

  const totalPages = Math.max(1, Math.ceil(filteredEvents.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages - 1)
  const pagedEvents = filteredEvents.slice(
    safePage * PAGE_SIZE,
    (safePage + 1) * PAGE_SIZE
  )
  const rangeStart = filteredEvents.length ? safePage * PAGE_SIZE + 1 : 0
  const rangeEnd = Math.min(filteredEvents.length, (safePage + 1) * PAGE_SIZE)

  const handleSort = (key: AuditSortKey) => {
    if (sortKey === key) {
      setSortDir(prev => (prev === 1 ? -1 : 1))
    } else {
      setSortKey(key)
      setSortDir(1)
    }
  }

  const renderSortIcon = (key: AuditSortKey) => {
    if (sortKey !== key) return <UnfoldMoreIcon className='as-sort-icon' />
    return sortDir === 1 ? (
      <ArrowDropUpIcon className='as-sort-icon' />
    ) : (
      <ArrowDropDownIcon className='as-sort-icon' />
    )
  }

  const handleFromChange = (nextFrom: string) => {
    if (!nextFrom || nextFrom > toDate) {
      setWarningToast('Check the date range: “From” must be before “To”.')
      return
    }
    setFromDate(nextFrom)
    setPage(0)
  }

  const handleToChange = (nextTo: string) => {
    if (!nextTo || nextTo < fromDate) {
      setWarningToast('Check the date range: “From” must be before “To”.')
      return
    }
    setToDate(nextTo)
    setPage(0)
  }

  return (
    <Box className='as-page'>
      <Box className='as-container'>
        <Box className='as-page-head'>
          <Breadcrumbs
            aria-label='breadcrumb'
            separator={<NavigateNextIcon fontSize='small' />}
            className='as-breadcrumbs'
          >
            <Typography component='span' className='as-crumb-link'>
              Home
            </Typography>
            <Typography component='span' className='as-crumb-current'>
              Audit and security
            </Typography>
          </Breadcrumbs>

          <Typography component='h1' className='as-title'>
            Audit and security
          </Typography>
          <Typography className='as-subtitle'>
            Security-sensitive and administrative events across the platform
          </Typography>
        </Box>

        <Box className='as-kpis'>
          <Box className='as-kpi as-kpi-b'>
            <Box className='as-kpi-icon' aria-hidden='true'>
              <DescriptionOutlinedIcon fontSize='small' />
            </Box>
            <Box>
              <div className='as-kpi-val'>{filteredEvents.length}</div>
              <div className='as-kpi-label'>Events in view</div>
            </Box>
          </Box>

          <Box
            className={`as-kpi ${
              security30d.length > 0 ? 'as-kpi-r' : 'as-kpi-g'
            }`}
          >
            <Box className='as-kpi-icon' aria-hidden='true'>
              <GppMaybeOutlinedIcon fontSize='small' />
            </Box>
            <Box>
              <div className='as-kpi-val'>{security30d.length}</div>
              <div className='as-kpi-label'>Security events · 30d</div>
            </Box>
          </Box>

          <Box className='as-kpi as-kpi-a'>
            <Box className='as-kpi-icon' aria-hidden='true'>
              <BlockOutlinedIcon fontSize='small' />
            </Box>
            <Box>
              <div className='as-kpi-val'>{accessDenied30dCount}</div>
              <div className='as-kpi-label'>Access denied · 30d</div>
            </Box>
          </Box>

          <Box className='as-kpi as-kpi-s'>
            <Box className='as-kpi-icon' aria-hidden='true'>
              <HighlightOffOutlinedIcon fontSize='small' />
            </Box>
            <Box>
              <div className='as-kpi-val'>{failedSignIns30dCount}</div>
              <div className='as-kpi-label'>Failed sign-ins · 30d</div>
            </Box>
          </Box>
        </Box>

        <Box component='section' className='as-card'>
          <Box className='as-card-body'>
            <Box className='as-filters'>
              <Box>
                <label htmlFor='as-activity-type' className='as-field-label'>
                  Activity type
                </label>
                <FormControl fullWidth size='small' className='as-filter-input'>
                  <Select
                    id='as-activity-type'
                    value={activityType}
                    onChange={event => {
                      setActivityType(event.target.value as ActivityFilter)
                      setPage(0)
                    }}
                  >
                    {ACTIVITY_TYPES.map(item => (
                      <MenuItem key={item.value} value={item.value}>
                        {item.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Box>

              <Box>
                <label htmlFor='as-user-filter' className='as-field-label'>
                  User
                </label>
                <FormControl fullWidth size='small' className='as-filter-input'>
                  <Select
                    id='as-user-filter'
                    displayEmpty
                    value={userFilter}
                    onChange={event => {
                      setUserFilter(event.target.value)
                      setPage(0)
                    }}
                  >
                    <MenuItem value=''>Anyone</MenuItem>
                    {actorOptions.map(actor => (
                      <MenuItem key={actor.id} value={actor.id}>
                        {actor.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Box>

              <Box>
                <label htmlFor='as-project-filter' className='as-field-label'>
                  Project
                </label>
                <FormControl fullWidth size='small' className='as-filter-input'>
                  <Select
                    id='as-project-filter'
                    displayEmpty
                    value={projectFilter}
                    onChange={event => {
                      setProjectFilter(event.target.value)
                      setPage(0)
                    }}
                  >
                    <MenuItem value=''>Any (incl. platform events)</MenuItem>
                    {STATIC_PROJECTS.map(project => (
                      <MenuItem key={project.id} value={project.id}>
                        {project.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Box>

              <Box>
                <label htmlFor='as-from-date' className='as-field-label'>
                  From
                </label>
                <TextField
                  id='as-from-date'
                  type='date'
                  size='small'
                  fullWidth
                  className='as-filter-input'
                  value={fromDate}
                  onChange={event => handleFromChange(event.target.value)}
                />
              </Box>

              <Box>
                <label htmlFor='as-to-date' className='as-field-label'>
                  To
                </label>
                <TextField
                  id='as-to-date'
                  type='date'
                  size='small'
                  fullWidth
                  className='as-filter-input'
                  value={toDate}
                  onChange={event => handleToChange(event.target.value)}
                />
              </Box>
            </Box>

            <Box className='as-dt-tools'>
              <TextField
                size='small'
                placeholder='Search action, target or detail…'
                value={searchQuery}
                className='as-dt-search'
                onChange={event => {
                  setSearchQuery(event.target.value)
                  setPage(0)
                }}
                slotProps={{
                  htmlInput: { 'aria-label': 'Search audit events' },
                  input: {
                    startAdornment: (
                      <InputAdornment position='start'>
                        <SearchOutlinedIcon className='as-search-icon' />
                      </InputAdornment>
                    )
                  }
                }}
              />
            </Box>

            {filteredEvents.length === 0 ? (
              <Box className='as-empty'>
                <ArticleOutlinedIcon className='as-empty-icon' />
                <Typography component='h6' className='as-empty-title'>
                  No events match these filters
                </Typography>
                <Typography className='as-empty-text'>
                  Try widening the date range or clearing the search and
                  dropdown filters.
                </Typography>
              </Box>
            ) : (
              <>
                <Box className='as-table-wrap'>
                  <Table className='as-table'>
                    <TableHead>
                      <TableRow>
                        <TableCell>
                          <button
                            type='button'
                            className={`as-th-sort ${
                              sortKey === 'at' ? 'is-sorted' : ''
                            }`}
                            onClick={() => handleSort('at')}
                          >
                            Time (local)
                            {renderSortIcon('at')}
                          </button>
                        </TableCell>
                        <TableCell>
                          <button
                            type='button'
                            className={`as-th-sort ${
                              sortKey === 'actor' ? 'is-sorted' : ''
                            }`}
                            onClick={() => handleSort('actor')}
                          >
                            Actor
                            {renderSortIcon('actor')}
                          </button>
                        </TableCell>
                        <TableCell>
                          <button
                            type='button'
                            className={`as-th-sort ${
                              sortKey === 'action' ? 'is-sorted' : ''
                            }`}
                            onClick={() => handleSort('action')}
                          >
                            Action
                            {renderSortIcon('action')}
                          </button>
                        </TableCell>
                        <TableCell>Target</TableCell>
                        <TableCell>Project</TableCell>
                        <TableCell>
                          <button
                            type='button'
                            className={`as-th-sort ${
                              sortKey === 'outcome' ? 'is-sorted' : ''
                            }`}
                            onClick={() => handleSort('outcome')}
                          >
                            Result
                            {renderSortIcon('outcome')}
                          </button>
                        </TableCell>
                        <TableCell>Source</TableCell>
                        <TableCell>Details</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {pagedEvents.map(event => {
                        const actor = event.actor
                          ? userById.get(event.actor)
                          : undefined
                        const project = event.projectId
                          ? projectById.get(event.projectId)
                          : undefined

                        return (
                          <TableRow key={event.id}>
                            <TableCell>
                              <span className='as-time'>
                                {formatDateTime(event.at)}
                              </span>
                            </TableCell>

                            <TableCell>
                              {actor ? (
                                <span className='as-person'>
                                  <Avatar
                                    className='as-avatar'
                                    sx={getAvatarColors(actor.id)}
                                  >
                                    {getInitials(actor.name)}
                                  </Avatar>
                                  <span className='as-actor-name'>
                                    {actor.name}
                                  </span>
                                </span>
                              ) : (
                                <span className='as-cell-muted'>
                                  Unknown identity
                                </span>
                              )}
                            </TableCell>

                            <TableCell>
                              <code className='as-code-act'>
                                {event.action}
                              </code>
                            </TableCell>

                            <TableCell>
                              <span className='as-target-type'>
                                {event.targetType}
                              </span>
                              <span className='as-target-val'>
                                {event.target}
                              </span>
                            </TableCell>

                            <TableCell>
                              {project ? (
                                project.code
                              ) : (
                                <span className='as-cell-muted'>Platform</span>
                              )}
                            </TableCell>

                            <TableCell>
                              <span className={`as-oc as-oc-${event.outcome}`}>
                                {event.outcome.toLowerCase()}
                              </span>
                            </TableCell>

                            <TableCell>
                              <span className='as-cell-muted'>{event.ip}</span>
                            </TableCell>

                            <TableCell>
                              <span className='as-detail-text'>
                                {event.detail}
                              </span>
                            </TableCell>
                          </TableRow>
                        )
                      })}
                    </TableBody>
                  </Table>
                </Box>

                <Box className='as-dt-foot'>
                  <span>
                    {rangeStart}–{rangeEnd} of {filteredEvents.length}
                  </span>
                  {totalPages > 1 && (
                    <Box className='as-pager'>
                      <button
                        type='button'
                        className='as-pager-btn'
                        disabled={safePage === 0}
                        aria-label='Previous page'
                        onClick={() => setPage(prev => Math.max(0, prev - 1))}
                      >
                        <ChevronLeftIcon fontSize='small' />
                      </button>
                      <span className='as-pager-info'>
                        Page {safePage + 1} / {totalPages}
                      </span>
                      <button
                        type='button'
                        className='as-pager-btn'
                        disabled={safePage >= totalPages - 1}
                        aria-label='Next page'
                        onClick={() =>
                          setPage(prev => Math.min(totalPages - 1, prev + 1))
                        }
                      >
                        <ChevronRightIcon fontSize='small' />
                      </button>
                    </Box>
                  )}
                </Box>
              </>
            )}

            <p className='as-note-line'>
              <LockOutlinedIcon className='as-note-icon' />
              <span>
                Tokens, cookies, passwords and Google subject IDs are never
                written to the audit log. Source addresses are partly masked. In
                production these records are append-only and retained as
                required (CERT-In, 180 days in India).
              </span>
            </p>
          </Box>
        </Box>
      </Box>

      <Snackbar
        open={warningToast !== null}
        autoHideDuration={4000}
        onClose={() => setWarningToast(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          severity='warning'
          variant='filled'
          onClose={() => setWarningToast(null)}
          sx={{ width: '100%' }}
        >
          {warningToast}
        </Alert>
      </Snackbar>
    </Box>
  )
}

export default AuditAndSecurity
