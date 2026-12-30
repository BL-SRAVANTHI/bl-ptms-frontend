import { useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'

import {
  ThemeProvider,
  createTheme,
  CssBaseline,
  Box,
  Drawer,
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  TextField,
  InputAdornment,
  Select,
  MenuItem,
  Avatar,
  Badge,
  Tooltip
} from '@mui/material'

import type { SelectChangeEvent } from '@mui/material'

import {
  ConfirmationNumberOutlined,
  DashboardOutlined,
  WorkOutlined,
  FolderOpenOutlined,
  BarChartOutlined,
  GppGoodOutlined,
  PrivacyTipOutlined,
  InfoOutlined,
  Search,
  NotificationsNoneOutlined,
  ViewSidebarOutlined,
  AccountTreeOutlined,
  Menu as MenuIcon,
  PeopleOutlined
} from '@mui/icons-material'

import './Layout.css'
import MainDashboard from '../main_dashboard/MainDashboard'
import Projects from '../projects/Projects'
import Tickets from '../tickets/Tickets'
import UsersAndAccess from '../usersandaccess/UsersAndAccess'
import Privacy from '../main_dashboard/privacy/Privacy'
import AuditAndSecurity from '../main_dashboard/audit/AuditAndSecurity'

const SIDEBAR_WIDTH = 246

type TabId =
  | 'dashboard'
  | 'my-work'
  | 'tickets'
  | 'projects'
  | 'reports'
  | 'audit'
  | 'privacy'
  | 'about'
  | 'users-and-access'

type NavItem = {
  id: TabId
  label: string
  icon: ReactNode
}

const mainNav: NavItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: <DashboardOutlined />
  },
  {
    id: 'my-work',
    label: 'My work',
    icon: <WorkOutlined />
  },
  {
    id: 'tickets',
    label: 'Tickets',
    icon: <ConfirmationNumberOutlined />
  },
  {
    id: 'projects',
    label: 'Projects',
    icon: <FolderOpenOutlined />
  },
  {
    id: 'users-and-access',
    label: 'User & access',
    icon: <PeopleOutlined />
  },
  {
    id: 'reports',
    label: 'Reports',
    icon: <BarChartOutlined />
  },
  {
    id: 'audit',
    label: 'Audit & security',
    icon: <GppGoodOutlined />
  },
  {
    id: 'privacy',
    label: 'Privacy',
    icon: <PrivacyTipOutlined />
  }
]

const tabTitles: Record<TabId, string> = {
  dashboard: 'Dashboard',
  'my-work': 'My work',
  tickets: 'Tickets',
  projects: 'Projects',
  'users-and-access': 'Users & access',
  reports: 'Reports',
  audit: 'Audit & security',
  privacy: 'Privacy',
  about: 'About this prototype'
}

function DashboardLayout () {
  // Automatically detect Chrome / Windows display mode
  const [mode, setMode] = useState<'light' | 'dark'>(() => {
    return window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light'
  })

  // Listen for display mode changes
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')

    const handleThemeChange = (event: MediaQueryListEvent) => {
      setMode(event.matches ? 'dark' : 'light')
    }

    mediaQuery.addEventListener('change', handleThemeChange)

    return () => {
      mediaQuery.removeEventListener('change', handleThemeChange)
    }
  }, [])

  const [activeTab, setActiveTab] = useState<TabId>('dashboard')
  const [project, setProject] = useState('all')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [sidebarVisible, setSidebarVisible] = useState(true)

  // MUI theme
  const theme = useMemo(
    () =>
      createTheme({
        palette: {
          mode,
          primary: {
            main: '#159b72'
          },
          background: {
            default: mode === 'light' ? '#f5f7f7' : '#111817',
            paper: mode === 'light' ? '#ffffff' : '#1b2422'
          },
          text: {
            primary: mode === 'light' ? '#18211f' : '#edf4f1',
            secondary: mode === 'light' ? '#68736f' : '#a8b6b0'
          },
          divider: mode === 'light' ? '#e1e7e4' : '#34413c'
        },
        shape: {
          borderRadius: 10
        },
        typography: {
          fontFamily: 'Inter, Arial, sans-serif',
          button: {
            textTransform: 'none',
            fontWeight: 600
          }
        }
      }),
    [mode]
  )

  const handleProjectChange = (event: SelectChangeEvent) => {
    setProject(event.target.value)
  }

  const selectTab = (id: TabId) => {
    setActiveTab(id)
    setMobileOpen(false)
  }

  // Render the selected page
  const renderActiveTab = () => {
    switch (activeTab) {
      case 'dashboard':
        return <MainDashboard />

      case 'my-work':
        return <>My Work tab</>

      case 'tickets':
        return <Tickets />

      case 'projects':
        return <Projects />

      case 'users-and-access':
        return <UsersAndAccess />

      case 'reports':
        return <>Reports Tab</>

      case 'audit':
        return <AuditAndSecurity />

      case 'privacy':
        return <Privacy />

      case 'about':
        return <>About Tab</>

      default:
        return <MainDashboard />
    }
  }

  // Sidebar
  const sidebarContent = (
    <Box className='sidebar-inner'>
      <Box className='brand'>
        <Box className='brand-mark'>
          <ConfirmationNumberOutlined fontSize='small' />
        </Box>

        <Typography className='brand-name'>PTMS</Typography>
      </Box>

      <Box component='nav' className='navigation' aria-label='Main navigation'>
        {mainNav.map(item => (
          <Box
            component='button'
            key={item.id}
            className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
            onClick={() => selectTab(item.id)}
            type='button'
          >
            <span className='nav-icon'>{item.icon}</span>

            <span>{item.label}</span>
          </Box>
        ))}

        <Typography className='nav-section-label'>Prototype</Typography>

        <Box
          component='button'
          className={`nav-item ${activeTab === 'about' ? 'active' : ''}`}
          onClick={() => selectTab('about')}
          type='button'
        >
          <span className='nav-icon'>
            <InfoOutlined />
          </span>

          <span>About this prototype</span>
        </Box>
      </Box>

      {/* Sidebar profile */}
      <Box className='sidebar-user'>
        <Avatar className='user-avatar'>AM</Avatar>

        <Box className='user-details'>
          <Typography className='user-name'>Arjun Mehta</Typography>

          <Typography className='user-role'>Manager</Typography>
        </Box>
      </Box>
    </Box>
  )

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />

      <Box className={`app-shell ${mode}`}>
        {/* Desktop sidebar */}
        {sidebarVisible && (
          <Drawer
            variant='permanent'
            className='desktop-drawer'
            sx={{
              width: SIDEBAR_WIDTH,
              flexShrink: 0,
              '& .MuiDrawer-paper': {
                width: SIDEBAR_WIDTH,
                boxSizing: 'border-box',
                borderRight: 1,
                borderColor: 'divider',
                bgcolor: 'background.paper'
              }
            }}
          >
            {sidebarContent}
          </Drawer>
        )}

        {/* Mobile sidebar */}
        <Drawer
          variant='temporary'
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          className='mobile-drawer'
          sx={{
            '& .MuiDrawer-paper': {
              width: SIDEBAR_WIDTH,
              bgcolor: 'background.paper'
            }
          }}
        >
          {sidebarContent}
        </Drawer>

        {/* Main area */}
        <Box className='main-area'>
          {/* Top navigation bar */}
          <AppBar
            position='sticky'
            color='inherit'
            elevation={0}
            className='topbar'
          >
            <Toolbar className='topbar-toolbar'>
              <Box className='topbar-left'>
                {/* Sidebar toggle */}
                <IconButton
                  size='small'
                  onClick={() => {
                    if (window.matchMedia('(max-width: 760px)').matches) {
                      setMobileOpen(true)
                    } else {
                      setSidebarVisible(visible => !visible)
                    }
                  }}
                  aria-label='Toggle sidebar'
                >
                  {sidebarVisible ? <ViewSidebarOutlined /> : <MenuIcon />}
                </IconButton>

                {/* Search bar */}
                <TextField
                  className='global-search'
                  size='small'
                  placeholder='Search tickets, projects...'
                  slotProps={{
                    htmlInput: {
                      'aria-label': 'Search tickets and projects'
                    },
                    input: {
                      startAdornment: (
                        <InputAdornment position='start'>
                          <Search fontSize='small' />
                        </InputAdornment>
                      )
                    }
                  }}
                />
              </Box>

              {/* Right side topbar */}
              <Box className='topbar-actions'>
                <AccountTreeOutlined
                  className='project-icon'
                  fontSize='small'
                />

                {/* Project dropdown */}
                <Select
                  size='small'
                  value={project}
                  onChange={handleProjectChange}
                  className='project-select'
                  inputProps={{
                    'aria-label': 'Select project'
                  }}
                >
                  <MenuItem value='all'>All my projects (2)</MenuItem>

                  <MenuItem value='atlas'>Project Atlas</MenuItem>

                  <MenuItem value='orion'>Project Orion</MenuItem>
                </Select>

                {/* Notifications */}
                <Tooltip title='Notifications'>
                  <IconButton aria-label='Notifications'>
                    <Badge badgeContent={1} color='error'>
                      <NotificationsNoneOutlined />
                    </Badge>
                  </IconButton>
                </Tooltip>

                {/* Profile */}
                <Box className='topbar-profile'>
                  <Avatar className='top-avatar'>AM</Avatar>

                  <Typography className='top-profile-name'>Arjun</Typography>
                </Box>
              </Box>
            </Toolbar>
          </AppBar>

          <Box className='main-area'>
            <Box component='main' className='page-content'>
              <Box
                className='empty-tab-content'
                aria-label={`${tabTitles[activeTab]} content area`}
              >
                {renderActiveTab()}
              </Box>
            </Box>
          </Box>
        </Box>
      </Box>
    </ThemeProvider>
  )
}

export default DashboardLayout
