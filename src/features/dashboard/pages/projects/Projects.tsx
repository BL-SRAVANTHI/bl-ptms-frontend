import { useMemo, useState, type FormEvent } from 'react'
import {
  Box,
  Typography,
  Button,
  Paper,
  TextField,
  InputAdornment,
  FormControl,
  Select,
  MenuItem,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Avatar,
  LinearProgress,
  useTheme
} from '@mui/material'

import SearchIcon from '@mui/icons-material/Search'
import AddIcon from '@mui/icons-material/Add'
import CloseIcon from '@mui/icons-material/Close'
import CalendarTodayOutlinedIcon from '@mui/icons-material/CalendarTodayOutlined'
import FolderOutlinedIcon from '@mui/icons-material/FolderOutlined'

import './Projects.css'

interface Project {
  id: number
  name: string
  code: string
  description: string
  manager: string
  status: string
  startDate: string
  endDate: string
  progress: number
  members: number
  openTickets: number
  overdue: number
}

interface ProjectForm {
  name: string
  code: string
  description: string
  manager: string
  status: string
  startDate: string
  endDate: string
}

const managers = ['Arjun Mehta', 'Priya Sharma', 'Rahul Kumar', 'Sneha Reddy']

const initialProjects: Project[] = [
  {
    id: 1,
    name: 'Project Atlas',
    code: 'ATL',
    description:
      'Customer self-service portal: registration, profile, orders, invoices and support requests.',
    manager: 'Arjun Mehta',
    status: 'Active',
    startDate: '2026-07-25',
    endDate: '2027-03-07',
    progress: 33,
    members: 7,
    openTickets: 10,
    overdue: 3
  },
  {
    id: 2,
    name: 'Project Orion',
    code: 'ORN',
    description:
      'Warehouse inventory mobile app for stock counts, receipts, transfers and pick lists.',
    manager: 'Arjun Mehta',
    status: 'Active',
    startDate: '2026-10-13',
    endDate: '2027-04-21',
    progress: 27,
    members: 6,
    openTickets: 8,
    overdue: 2
  }
]

const getToday = () => {
  const date = new Date()
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

const emptyForm: ProjectForm = {
  name: '',
  code: '',
  description: '',
  manager: '',
  status: 'Planned',
  startDate: getToday(),
  endDate: ''
}

const formatDate = (date: string) => {
  if (!date) return ''

  return new Date(`${date}T00:00:00`).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  })
}

const getDaysRemaining = (date: string) => {
  if (!date) return 0

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const end = new Date(`${date}T00:00:00`)

  return Math.ceil((end.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
}

const Projects = () => {
  const theme = useTheme()
  const isDark = theme.palette.mode === 'dark'

  const [projects, setProjects] = useState<Project[]>(initialProjects)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [form, setForm] = useState<ProjectForm>({
    ...emptyForm,
    startDate: getToday()
  })
  const [errors, setErrors] = useState<Partial<ProjectForm>>({})

  const filteredProjects = useMemo(() => {
    return projects.filter(project => {
      const searchText = search.toLowerCase()

      const matchesSearch =
        project.name.toLowerCase().includes(searchText) ||
        project.code.toLowerCase().includes(searchText) ||
        project.description.toLowerCase().includes(searchText)

      const matchesStatus =
        statusFilter === 'All' || project.status === statusFilter

      return matchesSearch && matchesStatus
    })
  }, [projects, search, statusFilter])

  const updateForm = (field: keyof ProjectForm, value: string) => {
    setForm(previous => ({
      ...previous,
      [field]: field === 'code' ? value.toUpperCase() : value
    }))

    setErrors(previous => ({
      ...previous,
      [field]: undefined
    }))
  }

  const openCreateDialog = () => {
    setForm({
      ...emptyForm,
      startDate: getToday()
    })
    setErrors({})
    setDialogOpen(true)
  }

  const closeDialog = () => {
    setDialogOpen(false)
    setErrors({})
  }

  const handleCreateProject = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const newErrors: Partial<ProjectForm> = {}

    if (!form.name.trim()) {
      newErrors.name = 'Project name is required'
    }

    if (!form.code.trim()) {
      newErrors.code = 'Project code is required'
    } else if (!/^[A-Z]{2,6}$/.test(form.code)) {
      newErrors.code = 'Enter 2–6 uppercase letters'
    } else if (projects.some(project => project.code === form.code)) {
      newErrors.code = 'This project code already exists'
    }

    if (!form.manager) {
      newErrors.manager = 'Please select a project manager'
    }

    if (!form.startDate) {
      newErrors.startDate = 'Start date is required'
    }

    if (!form.endDate) {
      newErrors.endDate = 'Expected completion date is required'
    }

    if (form.startDate && form.endDate && form.endDate < form.startDate) {
      newErrors.endDate = 'Completion date must be after start date'
    }

    setErrors(newErrors)

    if (Object.keys(newErrors).length > 0) return

    const newProject: Project = {
      id: Date.now(),
      name: form.name.trim(),
      code: form.code,
      description: form.description.trim(),
      manager: form.manager,
      status: form.status,
      startDate: form.startDate,
      endDate: form.endDate,
      progress: 0,
      members: 1,
      openTickets: 0,
      overdue: 0
    }

    setProjects(previous => [newProject, ...previous])
    setSearch('')
    setStatusFilter('All')
    closeDialog()
  }

  const statusColor = (status: string) => {
    switch (status) {
      case 'Active':
        return 'success'
      case 'Completed':
        return 'info'
      case 'On hold':
        return 'warning'
      default:
        return 'default'
    }
  }

  return (
    <Box
      className='projects-page'
      data-theme={isDark ? 'dark' : 'light'}
      sx={{
        color: 'text.primary',
        backgroundColor: 'background.default'
      }}
    >
      {/* Page heading */}

      <Box className='projects-page-heading'>
        <Box>
          <Box className='projects-breadcrumb'>
            <Typography>Home</Typography>
            <span>/</span>
            <Typography color='text.primary'>Projects</Typography>
          </Box>

          <Typography component='h1' className='projects-title'>
            Projects
          </Typography>

          <Typography className='projects-subtitle'>
            Projects you are a member of, with your role in each
          </Typography>
        </Box>

        <Button
          variant='contained'
          startIcon={<AddIcon />}
          onClick={openCreateDialog}
          className='create-project-button'
        >
          Create project
        </Button>
      </Box>

      {/* Search and filters */}

      <Box className='projects-toolbar'>
        <TextField
          size='small'
          placeholder='Search projects'
          value={search}
          onChange={event => setSearch(event.target.value)}
          className='projects-search'
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position='start'>
                  <SearchIcon fontSize='small' />
                </InputAdornment>
              )
            }
          }}
        />

        <FormControl size='small' className='projects-status-filter'>
          <Select
            value={statusFilter}
            onChange={event => setStatusFilter(event.target.value)}
          >
            <MenuItem value='All'>Any status</MenuItem>
            <MenuItem value='Active'>Active</MenuItem>
            <MenuItem value='Planned'>Planned</MenuItem>
            <MenuItem value='On hold'>On hold</MenuItem>
            <MenuItem value='Completed'>Completed</MenuItem>
            <MenuItem value='Archived'>Archived</MenuItem>
          </Select>
        </FormControl>
      </Box>

      {/* Project cards */}

      <Box className='projects-grid'>
        {filteredProjects.map(project => {
          const daysRemaining = getDaysRemaining(project.endDate)

          return (
            <Paper elevation={0} className='project-card' key={project.id}>
              <Box className='project-card-top'>
                <Typography className='project-code'>{project.code}</Typography>

                <Box className='project-card-badges'>
                  <Chip
                    label={project.status}
                    size='small'
                    color={statusColor(project.status)}
                    className='project-status-chip'
                  />

                  <Chip
                    label='Manager'
                    size='small'
                    className='project-role-chip'
                  />
                </Box>
              </Box>

              <Typography className='project-card-title'>
                {project.name}
              </Typography>

              <Typography className='project-description'>
                {project.description || 'No description provided.'}
              </Typography>

              <Box className='project-progress'>
                <LinearProgress
                  variant='determinate'
                  value={project.progress}
                />
              </Box>

              <Box className='project-statistics'>
                <span>
                  <strong>{project.progress}%</strong> complete
                </span>

                <span>
                  <strong>{project.members}</strong> members
                </span>

                <span>
                  <strong>{project.openTickets}</strong> open
                </span>

                <span className={project.overdue > 0 ? 'overdue-text' : ''}>
                  <strong>{project.overdue}</strong> overdue
                </span>
              </Box>

              <Box className='project-card-footer'>
                <Box className='project-manager'>
                  <Avatar className='project-manager-avatar'>
                    {project.manager
                      .split(' ')
                      .map(word => word[0])
                      .join('')
                      .slice(0, 2)}
                  </Avatar>

                  <Box>
                    <Typography className='manager-name'>
                      {project.manager}
                    </Typography>
                    <Typography className='manager-role'>Manager</Typography>
                  </Box>
                </Box>

                <Box className='project-dates'>
                  <Typography>
                    {formatDate(project.startDate)} –{' '}
                    {formatDate(project.endDate)}
                  </Typography>

                  <Typography>
                    {daysRemaining >= 0
                      ? `${daysRemaining} days left`
                      : `${Math.abs(daysRemaining)} days overdue`}
                  </Typography>
                </Box>
              </Box>
            </Paper>
          )
        })}
      </Box>

      {filteredProjects.length === 0 && (
        <Paper elevation={0} className='projects-empty-state'>
          <FolderOutlinedIcon />
          <Typography>No projects found</Typography>
          <Typography>Try changing your search or status filter.</Typography>
        </Paper>
      )}

      {/* Create Project Dialog */}

      <Dialog
        open={dialogOpen}
        onClose={closeDialog}
        fullWidth
        maxWidth='md'
        className='create-project-dialog'
        slotProps={{
          paper: {
            className: 'create-project-dialog-paper'
          }
        }}
      >
        <Box
          component='form'
          onSubmit={handleCreateProject}
          className='create-project-form'
        >
          <DialogTitle className='create-project-title'>
            <Typography component='h2'>Create project</Typography>

            <IconButton
              onClick={closeDialog}
              size='small'
              aria-label='Close dialog'
            >
              <CloseIcon />
            </IconButton>
          </DialogTitle>

          <DialogContent className='create-project-content'>
            <Box className='create-project-fields'>
              {/* Project name */}

              <Box className='project-form-field project-name-field'>
                <Typography className='project-field-label'>
                  Project name *
                </Typography>

                <TextField
                  fullWidth
                  size='small'
                  placeholder='Project Vega'
                  value={form.name}
                  onChange={event => updateForm('name', event.target.value)}
                  error={!!errors.name}
                  helperText={errors.name}
                />
              </Box>

              {/* Project code */}

              <Box className='project-form-field project-code-field'>
                <Typography className='project-field-label'>
                  Project code *
                </Typography>

                <TextField
                  fullWidth
                  size='small'
                  placeholder='VGA'
                  value={form.code}
                  onChange={event => updateForm('code', event.target.value)}
                  slotProps={{
                    htmlInput: {
                      maxLength: 6
                    }
                  }}
                  error={!!errors.code}
                  helperText={
                    errors.code ||
                    '2–6 letters, unique. Used in ticket numbers.'
                  }
                />
              </Box>

              {/* Description */}

              <Box className='project-form-field project-description-field'>
                <Typography className='project-field-label'>
                  Description
                </Typography>

                <TextField
                  fullWidth
                  multiline
                  minRows={3}
                  maxRows={5}
                  value={form.description}
                  onChange={event =>
                    updateForm('description', event.target.value)
                  }
                />
              </Box>

              {/* Project manager */}

              <Box className='project-form-field'>
                <Typography className='project-field-label'>
                  Project manager *
                </Typography>

                <FormControl fullWidth size='small' error={!!errors.manager}>
                  <Select
                    displayEmpty
                    value={form.manager}
                    onChange={event =>
                      updateForm('manager', event.target.value)
                    }
                    renderValue={value =>
                      value || (
                        <span className='project-select-placeholder'>
                          Choose a manager...
                        </span>
                      )
                    }
                  >
                    {managers.map(manager => (
                      <MenuItem key={manager} value={manager}>
                        {manager}
                      </MenuItem>
                    ))}
                  </Select>

                  {errors.manager && (
                    <Typography className='project-field-error'>
                      {errors.manager}
                    </Typography>
                  )}
                </FormControl>
              </Box>

              {/* Status */}

              <Box className='project-form-field'>
                <Typography className='project-field-label'>
                  Status *
                </Typography>

                <FormControl fullWidth size='small'>
                  <Select
                    value={form.status}
                    onChange={event => updateForm('status', event.target.value)}
                  >
                    <MenuItem value='Planned'>Planned</MenuItem>
                    <MenuItem value='Active'>Active</MenuItem>
                    <MenuItem value='On hold'>On hold</MenuItem>
                    <MenuItem value='Completed'>Completed</MenuItem>
                    <MenuItem value='Archived'>Archived</MenuItem>
                  </Select>
                </FormControl>
              </Box>

              {/* Start date */}

              <Box className='project-form-field'>
                <Typography className='project-field-label'>
                  Start date *
                </Typography>

                <TextField
                  fullWidth
                  size='small'
                  type='date'
                  value={form.startDate}
                  onChange={event =>
                    updateForm('startDate', event.target.value)
                  }
                  error={!!errors.startDate}
                  helperText={errors.startDate}
                  slotProps={{
                    input: {
                      endAdornment: (
                        <InputAdornment position='end'>
                          <CalendarTodayOutlinedIcon fontSize='small' />
                        </InputAdornment>
                      )
                    }
                  }}
                />
              </Box>

              {/* Expected completion date */}

              <Box className='project-form-field'>
                <Typography className='project-field-label'>
                  Expected completion date *
                </Typography>

                <TextField
                  fullWidth
                  size='small'
                  type='date'
                  value={form.endDate}
                  onChange={event => updateForm('endDate', event.target.value)}
                  error={!!errors.endDate}
                  helperText={errors.endDate}
                  slotProps={{
                    input: {
                      endAdornment: (
                        <InputAdornment position='end'>
                          <CalendarTodayOutlinedIcon fontSize='small' />
                        </InputAdornment>
                      )
                    }
                  }}
                />
              </Box>
            </Box>
          </DialogContent>

          <DialogActions className='create-project-actions'>
            <Button
              variant='outlined'
              onClick={closeDialog}
              className='cancel-project-button'
            >
              Cancel
            </Button>

            <Button
              type='submit'
              variant='contained'
              startIcon={<AddIcon />}
              className='submit-project-button'
            >
              Create project
            </Button>
          </DialogActions>
        </Box>
      </Dialog>
    </Box>
  )
}

export default Projects
