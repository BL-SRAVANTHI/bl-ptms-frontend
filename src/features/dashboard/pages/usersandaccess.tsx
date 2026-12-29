import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import {
  Alert,
  Avatar,
  Box,
  Breadcrumbs,
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormControlLabel,
  FormHelperText,
  IconButton,
  InputAdornment,
  Link,
  MenuItem,
  Select,
  Snackbar,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown'
import ArrowDropUpIcon from '@mui/icons-material/ArrowDropUp'
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft'
import ChevronRightIcon from '@mui/icons-material/ChevronRight'
import CloseIcon from '@mui/icons-material/Close'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import InboxOutlinedIcon from '@mui/icons-material/InboxOutlined'
import LinkOutlinedIcon from '@mui/icons-material/LinkOutlined'
import NavigateNextIcon from '@mui/icons-material/NavigateNext'
import PersonAddOutlinedIcon from '@mui/icons-material/PersonAddOutlined'
import SearchOutlinedIcon from '@mui/icons-material/SearchOutlined'
import UnfoldMoreIcon from '@mui/icons-material/UnfoldMore'
import UnsubscribeOutlinedIcon from '@mui/icons-material/UnsubscribeOutlined'
import './usersandaccess.css'

type UserStatus = 'ACTIVE' | 'PENDING' | 'DEACTIVATED' | 'SUSPENDED'
type ProjectRole = 'MANAGER' | 'LEAD' | 'DEVELOPER' | 'TESTER'
type MembershipStatus = 'ACTIVE' | 'REMOVED'
type TabKey = 'all' | 'ACTIVE' | 'PENDING' | 'inactive'
type SortKey = 'name' | 'email' | 'status' | 'lastLoginAt' | 'createdAt'

interface ProjectRecord {
  id: string
  code: string
  name: string
  status: 'PLANNED' | 'ACTIVE' | 'ON_HOLD' | 'COMPLETED' | 'ARCHIVED'
}

interface UserRecord {
  id: string
  name: string
  title: string
  email: string
  status: UserStatus
  platformRole: 'SYSTEM_ADMIN' | null
  googleLinked: boolean
  createdAt: string
  lastLoginAt: string | null
}

interface MembershipRecord {
  id: string
  projectId: string
  userId: string
  role: ProjectRole
  status: MembershipStatus
  joinedAt: string
  endedAt: string | null
}

interface InviteFormValues {
  name: string
  email: string
  title: string
  activate: boolean
  projectId: string
  role: ProjectRole | ''
}

interface InviteFormErrors {
  name?: string
  email?: string
  role?: string
}

interface EditFormValues {
  name: string
  title: string
}

interface EditFormErrors {
  name?: string
  title?: string
}

interface ToastState {
  message: string
  severity: 'success' | 'info'
}

const COMPANY_DOMAIN = 'acmesoft.example'
const CURRENT_ADMIN_ID = 'u1'
const PAGE_SIZE = 10

const PROJECT_ROLES: ProjectRole[] = ['MANAGER', 'LEAD', 'DEVELOPER', 'TESTER']

const ROLE_LABELS: Record<ProjectRole | 'SYSTEM_ADMIN', string> = {
  SYSTEM_ADMIN: 'System admin',
  MANAGER: 'Manager',
  LEAD: 'Team lead',
  DEVELOPER: 'Developer',
  TESTER: 'QA tester',
}

const AVATAR_HUES = [152, 200, 262, 18, 330, 45, 180, 290, 100, 230]
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

function daysAgoIso(days: number, hour = 9, minute = 0): string {
  const date = new Date()
  date.setDate(date.getDate() + days)
  date.setHours(hour, minute, 0, 0)
  return date.toISOString()
}

const STATIC_PROJECTS: ProjectRecord[] = [
  { id: 'p1', code: 'ATL', name: 'Project Atlas', status: 'ACTIVE' },
  { id: 'p2', code: 'ORN', name: 'Project Orion', status: 'ACTIVE' },
  { id: 'p3', code: 'NVA', name: 'Project Nova', status: 'ACTIVE' },
  { id: 'p4', code: 'HLX', name: 'Project Helix', status: 'PLANNED' },
]

function buildInitialUsers(): UserRecord[] {
  const rows: Array<[string, string, string, UserStatus, 'SYSTEM_ADMIN' | null, number, number | null]> = [
    ['u1', 'Priya Nair', 'IT Administrator', 'ACTIVE', 'SYSTEM_ADMIN', -420, -0.2],
    ['u2', 'Arjun Mehta', 'Delivery Manager', 'ACTIVE', null, -380, -0.1],
    ['u3', 'Kavya Iyer', 'Program Manager', 'ACTIVE', null, -360, -1],
    ['u4', 'Rahul Shah', 'Senior Software Engineer', 'ACTIVE', null, -300, -0.1],
    ['u5', 'Sneha Reddy', 'Tech Lead', 'ACTIVE', null, -310, -0.3],
    ['u6', 'Meera Pillai', 'QA Engineer', 'ACTIVE', null, -280, -0.2],
    ['u7', 'Vikram Singh', 'Software Engineer', 'ACTIVE', null, -240, -1],
    ['u8', 'Ananya Das', 'Software Engineer', 'ACTIVE', null, -230, -2],
    ['u9', 'Karthik Raman', 'QA Engineer', 'ACTIVE', null, -210, -1],
    ['u10', 'Divya Menon', 'Software Engineer', 'ACTIVE', null, -200, -3],
    ['u11', 'Farhan Qureshi', 'Tech Lead', 'ACTIVE', null, -330, -2],
    ['u12', 'Lakshmi Krishnan', 'Software Engineer', 'ACTIVE', null, -150, -1],
    ['u13', 'Nikhil Joshi', 'Software Engineer (new joiner)', 'PENDING', null, -1, null],
    ['u14', 'Suresh Babu', 'Software Engineer', 'DEACTIVATED', null, -500, -45],
  ]

  return rows.map(([id, name, title, status, platformRole, createdOffset, lastOffset]) => ({
    id,
    name,
    title,
    email: `${name.toLowerCase().replace(/ /g, '.')}@${COMPANY_DOMAIN}`,
    status,
    platformRole,
    googleLinked: true,
    createdAt: daysAgoIso(createdOffset, 9, 0),
    lastLoginAt:
      lastOffset === null
        ? null
        : daysAgoIso(Math.floor(lastOffset), 9 + (Number.parseInt(id.slice(1), 10) % 8), 12),
  }))
}

function buildInitialMemberships(): MembershipRecord[] {
  const activeRows: Array<[string, string, ProjectRole, number]> = [
    ['p1', 'u2', 'MANAGER', -150],
    ['p1', 'u5', 'LEAD', -150],
    ['p1', 'u4', 'DEVELOPER', -140],
    ['p1', 'u7', 'DEVELOPER', -140],
    ['p1', 'u8', 'DEVELOPER', -120],
    ['p1', 'u6', 'TESTER', -140],
    ['p1', 'u9', 'TESTER', -100],
    ['p2', 'u2', 'MANAGER', -70],
    ['p2', 'u4', 'LEAD', -70],
    ['p2', 'u10', 'DEVELOPER', -70],
    ['p2', 'u12', 'DEVELOPER', -65],
    ['p2', 'u7', 'DEVELOPER', -60],
    ['p2', 'u9', 'TESTER', -70],
    ['p3', 'u3', 'MANAGER', -170],
    ['p3', 'u11', 'LEAD', -170],
    ['p3', 'u8', 'DEVELOPER', -160],
    ['p3', 'u12', 'DEVELOPER', -150],
    ['p3', 'u10', 'DEVELOPER', -150],
    ['p3', 'u4', 'TESTER', -90],
    ['p3', 'u6', 'TESTER', -160],
    ['p4', 'u3', 'MANAGER', -5],
    ['p4', 'u11', 'LEAD', -5],
  ]

  const items: MembershipRecord[] = activeRows.map(([projectId, userId, role, offset], idx) => ({
    id: `m${idx + 1}`,
    projectId,
    userId,
    role,
    status: 'ACTIVE',
    joinedAt: daysAgoIso(offset, 9, 0),
    endedAt: null,
  }))

  items.push({
    id: 'm-removed-1',
    projectId: 'p1',
    userId: 'u14',
    role: 'DEVELOPER',
    status: 'REMOVED',
    joinedAt: daysAgoIso(-300, 9, 0),
    endedAt: daysAgoIso(-46, 11, 0),
  })

  return items
}

const INITIAL_INVITE_FORM: InviteFormValues = {
  name: '',
  email: '',
  title: '',
  activate: false,
  projectId: '',
  role: '',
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

function formatRelative(iso: string): string {
  const seconds = (Date.now() - new Date(iso).getTime()) / 1000
  if (seconds < 60) return 'just now'
  if (seconds < 3600) return `${Math.floor(seconds / 60)} min ago`
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} h ago`
  if (seconds < 86400 * 7) return `${Math.floor(seconds / 86400)} d ago`
  return formatDate(iso)
}

function UsersAndAccess() {
  const [users, setUsers] = useState<UserRecord[]>(() => buildInitialUsers())
  const [memberships, setMemberships] = useState<MembershipRecord[]>(() => buildInitialMemberships())

  const [activeTab, setActiveTab] = useState<TabKey>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [sortKey, setSortKey] = useState<SortKey>('name')
  const [sortDir, setSortDir] = useState<1 | -1>(1)
  const [page, setPage] = useState(0)

  const [selectedUserId, setSelectedUserId] = useState<string | null>(null)

  const [inviteOpen, setInviteOpen] = useState(false)
  const [inviteForm, setInviteForm] = useState<InviteFormValues>(INITIAL_INVITE_FORM)
  const [inviteErrors, setInviteErrors] = useState<InviteFormErrors>({})

  const [confirmTarget, setConfirmTarget] = useState<{
    user: UserRecord
    nextStatus: 'ACTIVE' | 'DEACTIVATED'
  } | null>(null)

  const [editOpen, setEditOpen] = useState(false)
  const [editForm, setEditForm] = useState<EditFormValues>({ name: '', title: '' })
  const [editErrors, setEditErrors] = useState<EditFormErrors>({})

  const [assignProjOpen, setAssignProjOpen] = useState(false)
  const [assignProjectId, setAssignProjectId] = useState('')
  const [assignRole, setAssignRole] = useState<ProjectRole | ''>('')
  const [assignErrors, setAssignErrors] = useState<{ projectId?: string; role?: string }>({})

  const [toast, setToast] = useState<ToastState | null>(null)

  const projectById = useMemo(
    () => new Map(STATIC_PROJECTS.map((project) => [project.id, project])),
    [],
  )

  const tabCounts = useMemo(
    () => ({
      all: users.length,
      ACTIVE: users.filter((u) => u.status === 'ACTIVE').length,
      PENDING: users.filter((u) => u.status === 'PENDING').length,
      inactive: users.filter((u) => u.status === 'DEACTIVATED' || u.status === 'SUSPENDED').length,
    }),
    [users],
  )

  const filteredUsers = useMemo(() => {
    const byTab = users.filter((user) => {
      if (activeTab === 'all') return true
      if (activeTab === 'ACTIVE') return user.status === 'ACTIVE'
      if (activeTab === 'PENDING') return user.status === 'PENDING'
      return user.status === 'DEACTIVATED' || user.status === 'SUSPENDED'
    })

    const query = searchQuery.trim().toLowerCase()
    const bySearch = query
      ? byTab.filter((user) =>
          `${user.name} ${user.email} ${user.title}`.toLowerCase().includes(query),
        )
      : byTab

    return [...bySearch].sort((a, b) => {
      const av = (a[sortKey] ?? '').toLowerCase()
      const bv = (b[sortKey] ?? '').toLowerCase()
      if (av > bv) return sortDir
      if (av < bv) return -sortDir
      return 0
    })
  }, [users, activeTab, searchQuery, sortKey, sortDir])

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages - 1)
  const pagedUsers = filteredUsers.slice(safePage * PAGE_SIZE, (safePage + 1) * PAGE_SIZE)
  const rangeStart = filteredUsers.length ? safePage * PAGE_SIZE + 1 : 0
  const rangeEnd = Math.min(filteredUsers.length, (safePage + 1) * PAGE_SIZE)

  const selectedUser = selectedUserId
    ? users.find((user) => user.id === selectedUserId) ?? null
    : null

  const activeMembershipsFor = (userId: string) =>
    memberships.filter((m) => m.userId === userId && m.status === 'ACTIVE')

  const handleTabChange = (tab: TabKey) => {
    setActiveTab(tab)
    setPage(0)
  }

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((prev) => (prev === 1 ? -1 : 1))
    } else {
      setSortKey(key)
      setSortDir(1)
    }
  }

  const renderSortIcon = (key: SortKey) => {
    if (sortKey !== key) return <UnfoldMoreIcon className="ua-sort-icon" />
    return sortDir === 1 ? (
      <ArrowDropUpIcon className="ua-sort-icon" />
    ) : (
      <ArrowDropDownIcon className="ua-sort-icon" />
    )
  }

  const openInviteDialog = () => {
    setInviteForm(INITIAL_INVITE_FORM)
    setInviteErrors({})
    setInviteOpen(true)
  }

  const handleInviteSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const errors: InviteFormErrors = {}
    const trimmedName = inviteForm.name.trim()
    const normalizedEmail = inviteForm.email.trim().toLowerCase()

    if (trimmedName.length < 3) {
      errors.name = 'Enter the employee’s full name.'
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(normalizedEmail)) {
      errors.email = `Enter a valid email address, for example name@${COMPANY_DOMAIN}.`
    } else if (!normalizedEmail.endsWith(`@${COMPANY_DOMAIN}`)) {
      errors.email = `Only @${COMPANY_DOMAIN} work accounts can be invited.`
    } else if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      errors.email = 'A user with this email already exists.'
    }

    if (inviteForm.projectId && !inviteForm.role) {
      errors.role = 'Choose the role for the selected project.'
    }

    if (Object.keys(errors).length > 0) {
      setInviteErrors(errors)
      return
    }

    const nowIso = new Date().toISOString()
    const newUserId = `u-${Date.now()}`
    const newUser: UserRecord = {
      id: newUserId,
      name: trimmedName,
      title: inviteForm.title.trim() || 'Employee',
      email: normalizedEmail,
      status: inviteForm.activate ? 'ACTIVE' : 'PENDING',
      platformRole: null,
      googleLinked: false,
      createdAt: nowIso,
      lastLoginAt: null,
    }

    setUsers((prev) => [...prev, newUser])

    if (inviteForm.projectId && inviteForm.role) {
      setMemberships((prev) => [
        ...prev,
        {
          id: `m-${Date.now()}`,
          projectId: inviteForm.projectId,
          userId: newUserId,
          role: inviteForm.role as ProjectRole,
          status: 'ACTIVE',
          joinedAt: nowIso,
          endedAt: null,
        },
      ])
    }

    setInviteOpen(false)
    setToast({
      message: `${newUser.name} invited${newUser.status === 'ACTIVE' ? ' and activated' : '. Status: pending'}`,
      severity: 'success',
    })
  }

  const handleConfirmStatusChange = () => {
    if (!confirmTarget) return
    const { user, nextStatus } = confirmTarget
    setUsers((prev) =>
      prev.map((item) => (item.id === user.id ? { ...item, status: nextStatus } : item)),
    )
    setConfirmTarget(null)
    setToast({
      message: `${user.name} is now ${nextStatus.toLowerCase()}`,
      severity: 'success',
    })
  }

  const openEditDialog = (user: UserRecord) => {
    setEditForm({ name: user.name, title: user.title })
    setEditErrors({})
    setEditOpen(true)
  }

  const handleEditSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!selectedUser) return

    const errors: EditFormErrors = {}
    const trimmedName = editForm.name.trim()
    const trimmedTitle = editForm.title.trim()

    if (trimmedName.length < 3) {
      errors.name = 'Enter the employee’s full name.'
    }
    if (!trimmedTitle) {
      errors.title = 'Enter a job title.'
    }

    if (Object.keys(errors).length > 0) {
      setEditErrors(errors)
      return
    }

    setUsers((prev) =>
      prev.map((item) =>
        item.id === selectedUser.id
          ? { ...item, name: trimmedName, title: trimmedTitle }
          : item,
      ),
    )
    setEditOpen(false)
    setToast({ message: 'User updated', severity: 'success' })
  }

  const availableProjectsForSelected = selectedUser
    ? STATIC_PROJECTS.filter(
        (project) =>
          project.status !== 'ARCHIVED' &&
          !memberships.some(
            (m) =>
              m.userId === selectedUser.id &&
              m.projectId === project.id &&
              m.status === 'ACTIVE',
          ),
      )
    : []

  const openAssignProjectDialog = () => {
    if (!selectedUser) return
    if (availableProjectsForSelected.length === 0) {
      setToast({
        message: `${selectedUser.name} is already in every open project.`,
        severity: 'info',
      })
      return
    }
    setAssignProjectId('')
    setAssignRole('')
    setAssignErrors({})
    setAssignProjOpen(true)
  }

  const handleAssignProjectSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!selectedUser) return

    const errors: { projectId?: string; role?: string } = {}
    if (!assignProjectId) errors.projectId = 'Choose a project.'
    if (!assignRole) errors.role = 'Choose a role.'

    if (Object.keys(errors).length > 0) {
      setAssignErrors(errors)
      return
    }

    const project = projectById.get(assignProjectId)
    setMemberships((prev) => [
      ...prev,
      {
        id: `m-${Date.now()}`,
        projectId: assignProjectId,
        userId: selectedUser.id,
        role: assignRole as ProjectRole,
        status: 'ACTIVE',
        joinedAt: new Date().toISOString(),
        endedAt: null,
      },
    ])
    setAssignProjOpen(false)
    setToast({
      message: `${selectedUser.name} added to ${project?.name ?? 'project'} as ${ROLE_LABELS[assignRole as ProjectRole]}`,
      severity: 'success',
    })
  }

  const inviteErrorCount = Object.keys(inviteErrors).length
  const editErrorCount = Object.keys(editErrors).length
  const assignErrorCount = Object.keys(assignErrors).length

  const activeProjectsForInvite = STATIC_PROJECTS.filter((project) => project.status !== 'ARCHIVED')

  const selectedMemberships = selectedUser
    ? memberships
        .filter((m) => m.userId === selectedUser.id)
        .sort((a, b) => (a.status > b.status ? 1 : -1))
    : []

  const tabs: Array<{ key: TabKey; label: string }> = [
    { key: 'all', label: 'All' },
    { key: 'ACTIVE', label: 'Active' },
    { key: 'PENDING', label: 'Pending approval' },
    { key: 'inactive', label: 'Inactive' },
  ]

  return (
    <Box className="ua-page">
      <Box className="ua-container">
        {selectedUser ? (
          <>
            <Box className="ua-page-head">
              <Breadcrumbs
                aria-label="breadcrumb"
                separator={<NavigateNextIcon fontSize="small" />}
                className="ua-breadcrumbs"
              >
                <Link
                  component="button"
                  type="button"
                  className="ua-crumb-link"
                  onClick={() => setSelectedUserId(null)}
                >
                  Users and access
                </Link>
                <Typography component="span" className="ua-crumb-current">
                  {selectedUser.name}
                </Typography>
              </Breadcrumbs>

              <Box className="ua-ph-row">
                <Box>
                  <Typography component="h1" className="ua-title">
                    {selectedUser.name}
                  </Typography>
                  <Typography className="ua-subtitle">
                    {selectedUser.title} · {selectedUser.email}
                  </Typography>
                </Box>
                <Box className="ua-ph-actions">
                  <Button
                    type="button"
                    className="ua-btn-light"
                    startIcon={<EditOutlinedIcon fontSize="small" />}
                    onClick={() => openEditDialog(selectedUser)}
                  >
                    Edit
                  </Button>
                  {selectedUser.id !== CURRENT_ADMIN_ID &&
                    (selectedUser.status === 'ACTIVE' ? (
                      <Button
                        type="button"
                        className="ua-btn-outline-danger"
                        onClick={() =>
                          setConfirmTarget({ user: selectedUser, nextStatus: 'DEACTIVATED' })
                        }
                      >
                        Deactivate
                      </Button>
                    ) : (
                      <Button
                        type="button"
                        className="ua-btn-primary"
                        onClick={() =>
                          setConfirmTarget({ user: selectedUser, nextStatus: 'ACTIVE' })
                        }
                      >
                        Activate
                      </Button>
                    ))}
                </Box>
              </Box>
            </Box>

            <Box className="ua-detail">
              <Box>
                <Box component="section" className="ua-card">
                  <Box className="ua-card-header">
                    <Typography component="h3" className="ua-card-title">
                      Roles across projects
                    </Typography>
                    {!selectedUser.platformRole && (
                      <Button
                        type="button"
                        className="ua-btn-primary ua-btn-primary-sm"
                        startIcon={<AddIcon fontSize="small" />}
                        onClick={openAssignProjectDialog}
                      >
                        Assign project membership
                      </Button>
                    )}
                  </Box>
                  <Box className="ua-card-body">
                    {selectedUser.platformRole && (
                      <p className="ua-admin-role-note">
                        <span className="ua-role ua-role-SYSTEM_ADMIN">
                          {ROLE_LABELS.SYSTEM_ADMIN}
                        </span>
                        <span>
                          Platform-wide role. It covers users and configuration, not ticket work.
                        </span>
                      </p>
                    )}

                    {selectedMemberships.length > 0 ? (
                      <>
                        <Box className="ua-table-wrap">
                          <Table className="ua-table" size="small">
                            <TableHead>
                              <TableRow>
                                <TableCell>Project</TableCell>
                                <TableCell>Role in project</TableCell>
                                <TableCell>Membership</TableCell>
                                <TableCell>Joined</TableCell>
                                <TableCell>Ended</TableCell>
                              </TableRow>
                            </TableHead>
                            <TableBody>
                              {selectedMemberships.map((membership) => {
                                const project = projectById.get(membership.projectId)
                                return (
                                  <TableRow key={membership.id}>
                                    <TableCell>{project?.name ?? membership.projectId}</TableCell>
                                    <TableCell>
                                      <span className={`ua-role ua-role-${membership.role}`}>
                                        {ROLE_LABELS[membership.role]}
                                      </span>
                                    </TableCell>
                                    <TableCell>
                                      <span
                                        className={`ua-status ua-status-${
                                          membership.status === 'ACTIVE' ? 'ACTIVE' : 'DEACTIVATED'
                                        }`}
                                      >
                                        {membership.status.toLowerCase()}
                                      </span>
                                    </TableCell>
                                    <TableCell>
                                      <span className="ua-cell-muted">
                                        {formatDate(membership.joinedAt)}
                                      </span>
                                    </TableCell>
                                    <TableCell>
                                      <span className="ua-cell-muted">
                                        {membership.endedAt ? formatDate(membership.endedAt) : '—'}
                                      </span>
                                    </TableCell>
                                  </TableRow>
                                )
                              })}
                            </TableBody>
                          </Table>
                        </Box>
                        <p className="ua-note-line">
                          <span>
                            One person, a different role in each project. Access to a project comes
                            only from an active membership in it.
                          </span>
                        </p>
                      </>
                    ) : (
                      <Box className="ua-empty">
                        <InboxOutlinedIcon className="ua-empty-icon" />
                        <Typography component="h6" className="ua-empty-title">
                          Not a member of any project
                        </Typography>
                        <Typography className="ua-empty-text">
                          {selectedUser.platformRole
                            ? 'System admin accounts manage platform users and settings.'
                            : 'Add them to a project using Assign project membership.'}
                        </Typography>
                      </Box>
                    )}
                  </Box>
                </Box>
              </Box>

              <Box component="aside">
                <Box component="section" className="ua-card">
                  <Box className="ua-card-header">
                    <Typography component="h3" className="ua-card-title">
                      Account
                    </Typography>
                  </Box>
                  <Box className="ua-card-body">
                    <Box className="ua-account-avatar-wrap">
                      <Avatar
                        className="ua-avatar-lg"
                        sx={getAvatarColors(selectedUser.id)}
                      >
                        {getInitials(selectedUser.name)}
                      </Avatar>
                    </Box>

                    <dl className="ua-kv">
                      <dt>Status</dt>
                      <dd>
                        <span className={`ua-status ua-status-${selectedUser.status}`}>
                          {selectedUser.status.toLowerCase()}
                        </span>
                      </dd>
                      <dt>Email</dt>
                      <dd>{selectedUser.email}</dd>
                      <dt>Job title</dt>
                      <dd>{selectedUser.title}</dd>
                      <dt>Google identity</dt>
                      <dd>
                        {selectedUser.googleLinked ? (
                          <span className="ua-linked-id">
                            <LinkOutlinedIcon fontSize="small" />
                            Linked (subject ID hidden)
                          </span>
                        ) : (
                          'Not yet signed in'
                        )}
                      </dd>
                      <dt>Account created</dt>
                      <dd>{formatDate(selectedUser.createdAt)}</dd>
                      <dt>Last login</dt>
                      <dd>
                        {selectedUser.lastLoginAt
                          ? formatDateTime(selectedUser.lastLoginAt)
                          : 'Never'}
                      </dd>
                    </dl>
                  </Box>
                </Box>
              </Box>
            </Box>
          </>
        ) : (
          <>
            <Box className="ua-page-head">
              <Breadcrumbs
                aria-label="breadcrumb"
                separator={<NavigateNextIcon fontSize="small" />}
                className="ua-breadcrumbs"
              >
                <Typography component="span" className="ua-crumb-link">
                  Home
                </Typography>
                <Typography component="span" className="ua-crumb-current">
                  Users and access
                </Typography>
              </Breadcrumbs>

              <Box className="ua-ph-row">
                <Box>
                  <Typography component="h1" className="ua-title">
                    Users and access
                  </Typography>
                  <Typography className="ua-subtitle">
                    Platform accounts. Signing in with Google never grants a role on its own.
                  </Typography>
                </Box>
                <Box className="ua-ph-actions">
                  <Button
                    type="button"
                    className="ua-btn-primary"
                    startIcon={<PersonAddOutlinedIcon fontSize="small" />}
                    onClick={openInviteDialog}
                  >
                    Invite user
                  </Button>
                </Box>
              </Box>
            </Box>

            <Box className="ua-tabs" role="tablist" aria-label="Filter users by status">
              {tabs.map((tab) => {
                const isActive = activeTab === tab.key
                return (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={`ua-tab ${isActive ? 'is-active' : ''}`}
                    onClick={() => handleTabChange(tab.key)}
                  >
                    <span>{tab.label}</span>
                    <span className="ua-count">{tabCounts[tab.key]}</span>
                  </button>
                )
              })}
            </Box>

            <Box component="section" className="ua-card">
              <Box className="ua-card-body">
                <Box className="ua-dt-tools">
                  <TextField
                    size="small"
                    placeholder="Search name, email or title…"
                    value={searchQuery}
                    className="ua-dt-search"
                    onChange={(event) => {
                      setSearchQuery(event.target.value)
                      setPage(0)
                    }}
                    slotProps={{
                      htmlInput: { 'aria-label': 'Search users' },
                      input: {
                        startAdornment: (
                          <InputAdornment position="start">
                            <SearchOutlinedIcon className="ua-search-icon" />
                          </InputAdornment>
                        ),
                      },
                    }}
                  />
                </Box>

                {filteredUsers.length === 0 ? (
                  <Box className="ua-empty">
                    <SearchOutlinedIcon className="ua-empty-icon" />
                    <Typography component="h6" className="ua-empty-title">
                      No matches
                    </Typography>
                    <Typography className="ua-empty-text">
                      Try a different search or clear the status tab filter.
                    </Typography>
                  </Box>
                ) : (
                  <>
                    <Box className="ua-table-wrap">
                      <Table className="ua-table">
                        <TableHead>
                          <TableRow>
                            <TableCell>
                              <button
                                type="button"
                                className={`ua-th-sort ${sortKey === 'name' ? 'is-sorted' : ''}`}
                                onClick={() => handleSort('name')}
                              >
                                Employee
                                {renderSortIcon('name')}
                              </button>
                            </TableCell>
                            <TableCell>
                              <button
                                type="button"
                                className={`ua-th-sort ${sortKey === 'email' ? 'is-sorted' : ''}`}
                                onClick={() => handleSort('email')}
                              >
                                Email
                                {renderSortIcon('email')}
                              </button>
                            </TableCell>
                            <TableCell>
                              <button
                                type="button"
                                className={`ua-th-sort ${sortKey === 'status' ? 'is-sorted' : ''}`}
                                onClick={() => handleSort('status')}
                              >
                                Status
                                {renderSortIcon('status')}
                              </button>
                            </TableCell>
                            <TableCell>Projects and roles</TableCell>
                            <TableCell>
                              <button
                                type="button"
                                className={`ua-th-sort ${
                                  sortKey === 'lastLoginAt' ? 'is-sorted' : ''
                                }`}
                                onClick={() => handleSort('lastLoginAt')}
                              >
                                Last login
                                {renderSortIcon('lastLoginAt')}
                              </button>
                            </TableCell>
                            <TableCell>
                              <button
                                type="button"
                                className={`ua-th-sort ${
                                  sortKey === 'createdAt' ? 'is-sorted' : ''
                                }`}
                                onClick={() => handleSort('createdAt')}
                              >
                                Created
                                {renderSortIcon('createdAt')}
                              </button>
                            </TableCell>
                            <TableCell align="right" aria-label="Actions" />
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {pagedUsers.map((user) => {
                            const userMemberships = activeMembershipsFor(user.id)
                            return (
                              <TableRow
                                key={user.id}
                                className="ua-row-clickable"
                                onClick={() => setSelectedUserId(user.id)}
                              >
                                <TableCell>
                                  <span className="ua-person">
                                    <Avatar
                                      className="ua-avatar"
                                      sx={getAvatarColors(user.id)}
                                    >
                                      {getInitials(user.name)}
                                    </Avatar>
                                    <span>
                                      <span className="ua-person-name">{user.name}</span>
                                      <span className="ua-person-title">{user.title}</span>
                                    </span>
                                  </span>
                                </TableCell>

                                <TableCell>
                                  <span className="ua-cell-muted">{user.email}</span>
                                </TableCell>

                                <TableCell>
                                  <span className={`ua-status ua-status-${user.status}`}>
                                    {user.status.toLowerCase()}
                                  </span>
                                </TableCell>

                                <TableCell>
                                  {user.platformRole ? (
                                    <span className="ua-role ua-role-SYSTEM_ADMIN">
                                      {ROLE_LABELS.SYSTEM_ADMIN}
                                    </span>
                                  ) : userMemberships.length > 0 ? (
                                    <span className="ua-proj-pills">
                                      {userMemberships.map((membership) => {
                                        const project = projectById.get(membership.projectId)
                                        return (
                                          <span key={membership.id} className="ua-proj-pill">
                                            {project?.code ?? membership.projectId} ·{' '}
                                            {ROLE_LABELS[membership.role]}
                                          </span>
                                        )
                                      })}
                                    </span>
                                  ) : (
                                    <span className="ua-cell-muted">None</span>
                                  )}
                                </TableCell>

                                <TableCell>
                                  <span className="ua-cell-muted">
                                    {user.lastLoginAt
                                      ? formatRelative(user.lastLoginAt)
                                      : 'Never'}
                                  </span>
                                </TableCell>

                                <TableCell>
                                  <span className="ua-cell-muted">
                                    {formatDate(user.createdAt)}
                                  </span>
                                </TableCell>

                                <TableCell
                                  className="ua-cell-actions"
                                  onClick={(event) => event.stopPropagation()}
                                >
                                  {user.id === CURRENT_ADMIN_ID ? null : user.status === 'ACTIVE' ? (
                                    <Button
                                      type="button"
                                      className="ua-btn-light"
                                      onClick={() =>
                                        setConfirmTarget({ user, nextStatus: 'DEACTIVATED' })
                                      }
                                    >
                                      Deactivate
                                    </Button>
                                  ) : (
                                    <Button
                                      type="button"
                                      className="ua-btn-outline-primary"
                                      onClick={() =>
                                        setConfirmTarget({ user, nextStatus: 'ACTIVE' })
                                      }
                                    >
                                      Activate
                                    </Button>
                                  )}
                                </TableCell>
                              </TableRow>
                            )
                          })}
                        </TableBody>
                      </Table>
                    </Box>

                    <Box className="ua-dt-foot">
                      <span>
                        {rangeStart}–{rangeEnd} of {filteredUsers.length}
                      </span>
                      {totalPages > 1 && (
                        <Box className="ua-pager">
                          <button
                            type="button"
                            className="ua-pager-btn"
                            disabled={safePage === 0}
                            aria-label="Previous page"
                            onClick={() => setPage((prev) => Math.max(0, prev - 1))}
                          >
                            <ChevronLeftIcon fontSize="small" />
                          </button>
                          <span className="ua-pager-info">
                            Page {safePage + 1} / {totalPages}
                          </span>
                          <button
                            type="button"
                            className="ua-pager-btn"
                            disabled={safePage >= totalPages - 1}
                            aria-label="Next page"
                            onClick={() =>
                              setPage((prev) => Math.min(totalPages - 1, prev + 1))
                            }
                          >
                            <ChevronRightIcon fontSize="small" />
                          </button>
                        </Box>
                      )}
                    </Box>
                  </>
                )}
              </Box>
            </Box>
          </>
        )}
      </Box>

      {/* Invite User Dialog */}
      <Dialog
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
        fullWidth
        maxWidth="md"
        className="ua-dialog"
        aria-labelledby="ua-invite-title"
        slotProps={{ paper: { className: 'ua-dialog-paper' } }}
      >
        <Box component="form" onSubmit={handleInviteSubmit} noValidate>
          <DialogTitle id="ua-invite-title" className="ua-dialog-title">
            <span>Invite user</span>
            <IconButton aria-label="Close" size="small" onClick={() => setInviteOpen(false)}>
              <CloseIcon fontSize="small" />
            </IconButton>
          </DialogTitle>

          <DialogContent className="ua-dialog-content">
            {inviteErrorCount > 0 && (
              <Alert severity="error" className="ua-form-alert">
                Please fix {inviteErrorCount} field{inviteErrorCount > 1 ? 's' : ''} highlighted
                below.
              </Alert>
            )}

            <Box className="ua-form-grid">
              <Box>
                <label htmlFor="ua-invite-name" className="ua-field-label">
                  Full name *
                </label>
                <TextField
                  id="ua-invite-name"
                  size="small"
                  fullWidth
                  placeholder="Firstname Lastname"
                  value={inviteForm.name}
                  error={Boolean(inviteErrors.name)}
                  helperText={inviteErrors.name}
                  onChange={(event) => {
                    setInviteForm((prev) => ({ ...prev, name: event.target.value }))
                    if (inviteErrors.name) {
                      setInviteErrors((prev) => ({ ...prev, name: undefined }))
                    }
                  }}
                />
              </Box>

              <Box>
                <label htmlFor="ua-invite-email" className="ua-field-label">
                  Work email *
                </label>
                <TextField
                  id="ua-invite-email"
                  type="email"
                  size="small"
                  fullWidth
                  placeholder={`name@${COMPANY_DOMAIN}`}
                  value={inviteForm.email}
                  error={Boolean(inviteErrors.email)}
                  helperText={inviteErrors.email}
                  onChange={(event) => {
                    setInviteForm((prev) => ({ ...prev, email: event.target.value }))
                    if (inviteErrors.email) {
                      setInviteErrors((prev) => ({ ...prev, email: undefined }))
                    }
                  }}
                />
              </Box>

              <Box>
                <label htmlFor="ua-invite-title-input" className="ua-field-label">
                  Job title
                </label>
                <TextField
                  id="ua-invite-title-input"
                  size="small"
                  fullWidth
                  placeholder="Software Engineer"
                  value={inviteForm.title}
                  onChange={(event) =>
                    setInviteForm((prev) => ({ ...prev, title: event.target.value }))
                  }
                />
              </Box>

              <Box className="ua-checkbox-slot">
                <FormControlLabel
                  className="ua-checkbox-label"
                  control={
                    <Checkbox
                      className="ua-checkbox-checked"
                      checked={inviteForm.activate}
                      onChange={(event) =>
                        setInviteForm((prev) => ({ ...prev, activate: event.target.checked }))
                      }
                    />
                  }
                  label="Activate now (skip approval after first sign-in)"
                />
              </Box>

              <Box>
                <label htmlFor="ua-invite-project" className="ua-field-label">
                  Add to project
                </label>
                <FormControl fullWidth size="small">
                  <Select
                    id="ua-invite-project"
                    displayEmpty
                    value={inviteForm.projectId}
                    onChange={(event) => {
                      const nextProjectId = event.target.value
                      setInviteForm((prev) => ({
                        ...prev,
                        projectId: nextProjectId,
                        role: nextProjectId ? prev.role : '',
                      }))
                      if (!nextProjectId && inviteErrors.role) {
                        setInviteErrors((prev) => ({ ...prev, role: undefined }))
                      }
                    }}
                  >
                    <MenuItem value="">Not now</MenuItem>
                    {activeProjectsForInvite.map((project) => (
                      <MenuItem key={project.id} value={project.id}>
                        {project.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Box>

              <Box>
                <label htmlFor="ua-invite-role" className="ua-field-label">
                  Project role
                </label>
                <FormControl fullWidth size="small" error={Boolean(inviteErrors.role)}>
                  <Select
                    id="ua-invite-role"
                    displayEmpty
                    value={inviteForm.role}
                    onChange={(event) => {
                      setInviteForm((prev) => ({
                        ...prev,
                        role: event.target.value as ProjectRole | '',
                      }))
                      if (inviteErrors.role) {
                        setInviteErrors((prev) => ({ ...prev, role: undefined }))
                      }
                    }}
                  >
                    <MenuItem value="">—</MenuItem>
                    {PROJECT_ROLES.map((role) => (
                      <MenuItem key={role} value={role}>
                        {ROLE_LABELS[role]}
                      </MenuItem>
                    ))}
                  </Select>
                  {inviteErrors.role && <FormHelperText>{inviteErrors.role}</FormHelperText>}
                </FormControl>
              </Box>
            </Box>

            <p className="ua-dialog-note">
              <UnsubscribeOutlinedIcon className="ua-note-icon" />
              <span>
                Invitation emails are not sent: an email provider has not been chosen (GAP-04). The
                person signs in with Google using this address.
              </span>
            </p>
          </DialogContent>

          <DialogActions className="ua-dialog-actions">
            <Button type="button" className="ua-btn-light" onClick={() => setInviteOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" className="ua-btn-primary">
              Invite user
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      {/* Activate / Deactivate Confirm Dialog */}
      <Dialog
        open={confirmTarget !== null}
        onClose={() => setConfirmTarget(null)}
        fullWidth
        maxWidth="xs"
        className="ua-dialog"
        aria-labelledby="ua-confirm-title"
        slotProps={{ paper: { className: 'ua-dialog-paper' } }}
      >
        <DialogTitle id="ua-confirm-title" className="ua-dialog-title">
          <span>
            {confirmTarget?.nextStatus === 'ACTIVE' ? 'Activate' : 'Deactivate'}{' '}
            {confirmTarget?.user.name}?
          </span>
          <IconButton aria-label="Close" size="small" onClick={() => setConfirmTarget(null)}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </DialogTitle>

        <DialogContent className="ua-dialog-content">
          <p className="ua-confirm-text">
            {confirmTarget?.nextStatus === 'ACTIVE'
              ? `${confirmTarget.user.name} will be able to sign in. Activation does not add them to any project.`
              : `${confirmTarget?.user.name} will no longer be able to sign in. Their history is kept.`}
          </p>
        </DialogContent>

        <DialogActions className="ua-dialog-actions">
          <Button type="button" className="ua-btn-light" onClick={() => setConfirmTarget(null)}>
            Cancel
          </Button>
          <Button
            type="button"
            className={
              confirmTarget?.nextStatus === 'ACTIVE' ? 'ua-btn-primary' : 'ua-btn-danger'
            }
            onClick={handleConfirmStatusChange}
          >
            {confirmTarget?.nextStatus === 'ACTIVE' ? 'Activate' : 'Deactivate'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Edit User Dialog */}
      <Dialog
        open={editOpen}
        onClose={() => setEditOpen(false)}
        fullWidth
        maxWidth="xs"
        className="ua-dialog"
        aria-labelledby="ua-edit-title"
        slotProps={{ paper: { className: 'ua-dialog-paper' } }}
      >
        <Box component="form" onSubmit={handleEditSubmit} noValidate>
          <DialogTitle id="ua-edit-title" className="ua-dialog-title">
            <span>Edit {selectedUser?.name}</span>
            <IconButton aria-label="Close" size="small" onClick={() => setEditOpen(false)}>
              <CloseIcon fontSize="small" />
            </IconButton>
          </DialogTitle>

          <DialogContent className="ua-dialog-content">
            {editErrorCount > 0 && (
              <Alert severity="error" className="ua-form-alert">
                Please fix {editErrorCount} field{editErrorCount > 1 ? 's' : ''} highlighted below.
              </Alert>
            )}

            <Box className="ua-dialog-stack">
              <Box>
                <label htmlFor="ua-edit-name" className="ua-field-label">
                  Full name *
                </label>
                <TextField
                  id="ua-edit-name"
                  size="small"
                  fullWidth
                  value={editForm.name}
                  error={Boolean(editErrors.name)}
                  helperText={editErrors.name}
                  onChange={(event) => {
                    setEditForm((prev) => ({ ...prev, name: event.target.value }))
                    if (editErrors.name) setEditErrors((prev) => ({ ...prev, name: undefined }))
                  }}
                />
              </Box>

              <Box>
                <label htmlFor="ua-edit-job-title" className="ua-field-label">
                  Job title *
                </label>
                <TextField
                  id="ua-edit-job-title"
                  size="small"
                  fullWidth
                  value={editForm.title}
                  error={Boolean(editErrors.title)}
                  helperText={editErrors.title}
                  onChange={(event) => {
                    setEditForm((prev) => ({ ...prev, title: event.target.value }))
                    if (editErrors.title) setEditErrors((prev) => ({ ...prev, title: undefined }))
                  }}
                />
              </Box>

              <Box>
                <label htmlFor="ua-edit-email" className="ua-field-label">
                  Email
                </label>
                <TextField
                  id="ua-edit-email"
                  size="small"
                  fullWidth
                  disabled
                  value={selectedUser?.email ?? ''}
                />
                <p className="ua-field-help">
                  Email comes from Google and identifies nothing on its own; the Google subject ID
                  is the stable identity key.
                </p>
              </Box>
            </Box>
          </DialogContent>

          <DialogActions className="ua-dialog-actions">
            <Button type="button" className="ua-btn-light" onClick={() => setEditOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" className="ua-btn-primary">
              Save
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      {/* Assign Project Membership Dialog */}
      <Dialog
        open={assignProjOpen}
        onClose={() => setAssignProjOpen(false)}
        fullWidth
        maxWidth="xs"
        className="ua-dialog"
        aria-labelledby="ua-assign-title"
        slotProps={{ paper: { className: 'ua-dialog-paper' } }}
      >
        <Box component="form" onSubmit={handleAssignProjectSubmit} noValidate>
          <DialogTitle id="ua-assign-title" className="ua-dialog-title">
            <span>Assign project membership</span>
            <IconButton aria-label="Close" size="small" onClick={() => setAssignProjOpen(false)}>
              <CloseIcon fontSize="small" />
            </IconButton>
          </DialogTitle>

          <DialogContent className="ua-dialog-content">
            {assignErrorCount > 0 && (
              <Alert severity="error" className="ua-form-alert">
                Please fix {assignErrorCount} field{assignErrorCount > 1 ? 's' : ''} highlighted
                below.
              </Alert>
            )}

            {selectedUser && (
              <p className="ua-dialog-summary">
                <span>{selectedUser.name}</span>
                {selectedUser.status !== 'ACTIVE' && (
                  <span className={`ua-status ua-status-${selectedUser.status}`}>
                    {selectedUser.status.toLowerCase()}
                  </span>
                )}
              </p>
            )}

            <Box className="ua-dialog-stack">
              <Box>
                <label htmlFor="ua-assign-project" className="ua-field-label">
                  Project *
                </label>
                <FormControl fullWidth size="small" error={Boolean(assignErrors.projectId)}>
                  <Select
                    id="ua-assign-project"
                    displayEmpty
                    value={assignProjectId}
                    onChange={(event) => {
                      setAssignProjectId(event.target.value)
                      if (assignErrors.projectId) {
                        setAssignErrors((prev) => ({ ...prev, projectId: undefined }))
                      }
                    }}
                  >
                    <MenuItem value="">Choose a project…</MenuItem>
                    {availableProjectsForSelected.map((project) => (
                      <MenuItem key={project.id} value={project.id}>
                        {project.name}
                      </MenuItem>
                    ))}
                  </Select>
                  {assignErrors.projectId && (
                    <FormHelperText>{assignErrors.projectId}</FormHelperText>
                  )}
                </FormControl>
              </Box>

              <Box>
                <label htmlFor="ua-assign-role" className="ua-field-label">
                  Role in this project *
                </label>
                <FormControl fullWidth size="small" error={Boolean(assignErrors.role)}>
                  <Select
                    id="ua-assign-role"
                    displayEmpty
                    value={assignRole}
                    onChange={(event) => {
                      setAssignRole(event.target.value as ProjectRole | '')
                      if (assignErrors.role) {
                        setAssignErrors((prev) => ({ ...prev, role: undefined }))
                      }
                    }}
                  >
                    <MenuItem value="">Choose a role…</MenuItem>
                    {PROJECT_ROLES.map((role) => (
                      <MenuItem key={role} value={role}>
                        {ROLE_LABELS[role]}
                      </MenuItem>
                    ))}
                  </Select>
                  {assignErrors.role && <FormHelperText>{assignErrors.role}</FormHelperText>}
                </FormControl>
              </Box>
            </Box>
          </DialogContent>

          <DialogActions className="ua-dialog-actions">
            <Button
              type="button"
              className="ua-btn-light"
              onClick={() => setAssignProjOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" className="ua-btn-primary">
              Add membership
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      <Snackbar
        open={toast !== null}
        autoHideDuration={4000}
        onClose={() => setToast(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          severity={toast?.severity ?? 'success'}
          variant="filled"
          onClose={() => setToast(null)}
          sx={{ width: '100%' }}
        >
          {toast?.message}
        </Alert>
      </Snackbar>
    </Box>
  )
}

export default UsersAndAccess
