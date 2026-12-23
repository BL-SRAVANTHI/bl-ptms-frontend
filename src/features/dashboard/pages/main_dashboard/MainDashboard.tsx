import { useState } from 'react'
import { Alert, Box, Button, Chip, Paper, Typography } from '@mui/material'

import {
  AlarmOutlined,
  BarChartOutlined,
  BugReportOutlined,
  CheckCircleOutlined,
  CheckBoxOutlined,
  ErrorOutlined,
  GroupsOutlined,
  ViewKanbanOutlined,
  PlayCircleOutlined,
  StopCircleOutlined,
  ConfirmationNumberOutlined,
  TrendingUp
} from '@mui/icons-material'

import './MainDashboard.css'

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js'

import { Bar } from 'react-chartjs-2'

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend)

type DashboardTabProps = {
  onNavigate?: (tab: 'projects' | 'tickets' | 'reports') => void
}

type Ticket = {
  id: string
  title: string
  project: string
  owner: string
  type: 'BUG' | 'TASK' | 'IMPROVEMENT'
  status: string
  due: string
  overdue?: boolean
}

const upcomingTickets: Ticket[] = [
  {
    id: 'ATL-107',
    title: 'Invoice PDF download',
    project: 'Project Atlas',
    owner: 'Rahul Shah',
    type: 'TASK',
    status: 'Testing',
    due: 'Due today'
  },
  {
    id: 'ORN-203',
    title: 'Bin location lookup returns wrong aisle',
    project: 'Project Orion',
    owner: 'Divya Menon',
    type: 'BUG',
    status: 'Code review',
    due: 'Due today'
  },
  {
    id: 'ATL-106',
    title: 'Address book creates duplicate entries on save',
    project: 'Project Atlas',
    owner: 'Ananya Das',
    type: 'BUG',
    status: 'Ready for QA',
    due: 'In 1d'
  },
  {
    id: 'ORN-209',
    title: 'Stock transfer between warehouses',
    project: 'Project Orion',
    owner: 'Vikram Singh',
    type: 'TASK',
    status: 'Testing',
    due: 'In 1d'
  },
  {
    id: 'ATL-105',
    title: 'Order history pagination',
    project: 'Project Atlas',
    owner: 'Vikram Singh',
    type: 'IMPROVEMENT',
    status: 'Code review',
    due: 'In 2d'
  },
  {
    id: 'ORN-204',
    title: 'Goods receipt note screen',
    project: 'Project Orion',
    owner: 'Vikram Singh',
    type: 'TASK',
    status: 'Ready for QA',
    due: 'In 3d'
  },
  {
    id: 'ORN-202',
    title: 'Offline sync queue for stock counts',
    project: 'Project Orion',
    owner: 'Lakshmi Krishnan',
    type: 'TASK',
    status: 'In progress',
    due: '27 Dec 2026'
  }
]

const overdueTickets: Ticket[] = [
  {
    id: 'ORN-206',
    title: 'App crashes on Android 12 when camera permission is denied',
    project: 'Project Orion',
    owner: 'Divya Menon',
    type: 'BUG',
    status: 'Reopened',
    due: '4d overdue',
    overdue: true
  },
  {
    id: 'ATL-108',
    title: 'Session timeout warning banner',
    project: 'Project Atlas',
    owner: 'Vikram Singh',
    type: 'IMPROVEMENT',
    status: 'QA failed',
    due: '3d overdue',
    overdue: true
  },
  {
    id: 'ATL-111',
    title: 'Payment gateway timeout handling',
    project: 'Project Atlas',
    owner: 'Rahul Shah',
    type: 'BUG',
    status: 'Blocked',
    due: '2d overdue',
    overdue: true
  }
]

const teamWorkload = [
  { name: 'Vikram', count: 5 },
  { name: 'Rahul', count: 4 },
  { name: 'Divya', count: 3 },
  { name: 'Ananya', count: 2 },
  { name: 'Lakshmi', count: 2 }
]

function TicketTypeIcon ({ type }: { type: Ticket['type'] }) {
  if (type === 'BUG') return <BugReportOutlined />
  if (type === 'IMPROVEMENT') return <TrendingUp />
  return <CheckBoxOutlined />
}

function StatusChip ({ status }: { status: string }) {
  const statusClass = status.toLowerCase().replaceAll(' ', '-')

  return (
    <Chip
      size='small'
      label={status}
      className={`status-chip status-${statusClass}`}
    />
  )
}

function TicketList ({
  tickets,
  onTicketClick
}: {
  tickets: Ticket[]
  onTicketClick: (id: string) => void
}) {
  return (
    <Box component='ul' className='dashboard-ticket-list'>
      {tickets.map(ticket => (
        <li className='dashboard-ticket-row' key={ticket.id}>
          <button
            className='dashboard-ticket-link'
            type='button'
            onClick={() => onTicketClick(ticket.id)}
          >
            <span
              className={`ticket-type-icon type-${ticket.type.toLowerCase()}`}
            >
              <TicketTypeIcon type={ticket.type} />
            </span>

            <span className='dashboard-ticket-copy'>
              <span>
                <strong>{ticket.id}</strong> {ticket.title}
              </span>
              <small>
                {ticket.project} · {ticket.owner}
              </small>
            </span>
          </button>

          <span className='ticket-meta'>
            <StatusChip status={ticket.status} />

            <span
              className={`ticket-due ${
                ticket.overdue ? 'is-overdue' : 'is-soon'
              }`}
            >
              {ticket.overdue && <ErrorOutlined />}
              {ticket.due}
            </span>
          </span>
        </li>
      ))}
    </Box>
  )
}

function MainDashboard ({ onNavigate }: DashboardTabProps) {
  const [qaDone, setQaDone] = useState(false)
  const [notice, setNotice] = useState('')

  const openTicket = (id: string) => {
    setNotice(
      `Ticket ${id} selected. Connect this action to your ticket details page.`
    )
  }

  const markDone = () => {
    setQaDone(true)
    setNotice('ATL-113 has been marked as done.')
  }

  const kpis = [
    {
      value: '2',
      label: 'Managed projects',
      sub: '2 active',
      tone: 'green',
      icon: <ViewKanbanOutlined />,
      action: () => onNavigate?.('projects')
    },
    {
      value: '2',
      label: 'Active projects',
      tone: 'blue',
      icon: <PlayCircleOutlined />
    },
    {
      value: '8',
      label: 'Team members',
      tone: 'purple',
      icon: <GroupsOutlined />
    },
    {
      value: '18',
      label: 'Open tickets',
      tone: 'blue',
      icon: <ConfirmationNumberOutlined />,
      action: () => onNavigate?.('tickets')
    },
    {
      value: '8',
      label: 'Completed',
      sub: '31% of all tickets',
      tone: 'green',
      icon: <CheckCircleOutlined />
    },
    {
      value: '3',
      label: 'Overdue',
      sub: 'Past due date',
      tone: 'red',
      icon: <AlarmOutlined />
    }
  ]

  return (
    <Box className='dashboard-page'>
      {/* Page heading */}

      <Box className='dashboard-page-head'>
        <Box component='nav' aria-label='breadcrumb'>
          <ol className='dashboard-breadcrumb'>
            <li>
              <button type='button' onClick={() => onNavigate?.('reports')}>
                Home
              </button>
            </li>
            <li aria-current='page'>Dashboard</li>
          </ol>
        </Box>

        <Box className='dashboard-heading-row'>
          <Box>
            <Typography component='h1' className='dashboard-title'>
              Good morning, Arjun
            </Typography>

            <Typography className='dashboard-subtitle'>
              Manager dashboard · Project Atlas, Project Orion
            </Typography>
          </Box>

          <Button
            variant='outlined'
            className='dashboard-reports-button'
            startIcon={<BarChartOutlined />}
            onClick={() => onNavigate?.('reports')}
          >
            Reports
          </Button>
        </Box>
      </Box>

      {notice && (
        <Alert
          severity='info'
          onClose={() => setNotice('')}
          className='dashboard-notice'
        >
          {notice}
        </Alert>
      )}

      {/* KPI cards */}

      <Box className='dashboard-kpis'>
        {kpis.map(kpi => (
          <Paper
            key={kpi.label}
            component={kpi.action ? 'button' : 'div'}
            elevation={0}
            className={`dashboard-kpi kpi-${kpi.tone} ${
              kpi.action ? 'is-clickable' : ''
            }`}
            onClick={kpi.action}
          >
            <span className='kpi-icon'>{kpi.icon}</span>

            <span className='kpi-copy'>
              <strong className='kpi-value'>{kpi.value}</strong>

              <span className='kpi-label'>{kpi.label}</span>

              {kpi.sub && <small className='kpi-sub'>{kpi.sub}</small>}
            </span>
          </Paper>
        ))}
      </Box>

      {/* Attention cards */}

      <Box className='dashboard-attention-grid'>
        <Paper
          elevation={0}
          className='dashboard-panel attention-panel attention-qa'
        >
          <Typography component='h2' className='panel-title'>
            <CheckCircleOutlined />
            Passed QA, ready to close ({qaDone ? 0 : 1})
          </Typography>

          {!qaDone ? (
            <Box className='attention-ticket'>
              <button
                className='dashboard-ticket-link'
                type='button'
                onClick={() => openTicket('ATL-113')}
              >
                <span className='ticket-type-icon type-bug'>
                  <BugReportOutlined />
                </span>

                <span className='dashboard-ticket-copy'>
                  <span>
                    <strong>ATL-113</strong> Dashboard widgets load slowly
                  </span>
                  <small>Project Atlas · Vikram Singh</small>
                </span>
              </button>

              <span className='ticket-meta'>
                <StatusChip status='QA passed' />
                <span className='ticket-due is-soon'>In -1d</span>
              </span>

              <Button
                size='small'
                variant='contained'
                color='success'
                onClick={markDone}
              >
                Mark done
              </Button>
            </Box>
          ) : (
            <Typography className='empty-panel-message'>
              No tickets waiting to close.
            </Typography>
          )}
        </Paper>

        <Paper
          elevation={0}
          className='dashboard-panel attention-panel attention-blocked'
        >
          <Typography component='h2' className='panel-title'>
            <StopCircleOutlined />
            Blocked (1)
          </Typography>

          <Box className='attention-ticket'>
            <button
              className='dashboard-ticket-link'
              type='button'
              onClick={() => openTicket('ATL-111')}
            >
              <span className='ticket-type-icon type-bug'>
                <BugReportOutlined />
              </span>

              <span className='dashboard-ticket-copy'>
                <span>
                  <strong>ATL-111</strong> Payment gateway timeout handling
                </span>
                <small>Project Atlas · Rahul Shah</small>
              </span>
            </button>

            <span className='ticket-meta'>
              <StatusChip status='Blocked' />
              <span className='ticket-due is-overdue'>
                <ErrorOutlined /> 2d overdue
              </span>
            </span>
          </Box>
        </Paper>
      </Box>

      {/* Charts */}

      {/* Charts - Side by Side */}
      <Box className='dashboard-two-column chart-grid'>
        {/* Project Progress Chart */}
        <Paper elevation={0} className='dashboard-panel'>
          <Box className='panel-header'>
            <Typography component='h2' className='panel-title'>
              Project progress
            </Typography>
          </Box>

          <Box className='panel-body chart-container'>
            <Bar
              data={{
                labels: ['Atlas', 'Orion'],
                datasets: [
                  {
                    label: 'Done',
                    data: [5, 3],
                    backgroundColor: '#10a078',
                    borderRadius: 0,
                    barThickness: 68,
                    stack: 'project'
                  },
                  {
                    label: 'In flight',
                    data: [8, 6],
                    backgroundColor: '#2864e8',
                    borderRadius: 0,
                    barThickness: 68,
                    stack: 'project'
                  },
                  {
                    label: 'Unassigned',
                    data: [2, 2],
                    backgroundColor: '#cbd5e1',
                    borderRadius: 0,
                    barThickness: 68,
                    stack: 'project'
                  }
                ]
              }}
              options={{
                indexAxis: 'y',
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    display: true,
                    position: 'bottom',
                    labels: {
                      usePointStyle: true,
                      pointStyle: 'circle',
                      boxWidth: 9,
                      boxHeight: 9,
                      padding: 12,
                      color: '#64748b',
                      font: {
                        size: 12
                      }
                    }
                  },
                  tooltip: {
                    enabled: true
                  }
                },
                scales: {
                  x: {
                    stacked: true,
                    beginAtZero: true,
                    max: 16,
                    ticks: {
                      stepSize: 2,
                      color: '#64748b'
                    },
                    grid: {
                      color: '#e2e8f0'
                    },
                    border: {
                      display: false
                    }
                  },
                  y: {
                    stacked: true,
                    grid: {
                      color: '#e2e8f0'
                    },
                    ticks: {
                      color: '#64748b',
                      font: {
                        size: 12
                      }
                    },
                    border: {
                      display: false
                    }
                  }
                }
              }}
            />
          </Box>
        </Paper>

        {/* Team Workload Chart */}
        <Paper elevation={0} className='dashboard-panel'>
          <Box className='panel-header'>
            <Typography component='h2' className='panel-title'>
              Team workload · open tickets per person
            </Typography>
          </Box>

          <Box className='panel-body chart-container'>
            <Bar
              data={{
                labels: teamWorkload.map(person => person.name),
                datasets: [
                  {
                    label: 'Open tickets',
                    data: teamWorkload.map(person => person.count),
                    backgroundColor: teamWorkload.map((_person, index) =>
                      index === 0 ? '#f0520b' : '#10a078'
                    ),
                    borderRadius: 6,
                    borderSkipped: false,
                    barPercentage: 0.8,
                    categoryPercentage: 0.8
                  }
                ]
              }}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    display: false
                  },
                  tooltip: {
                    enabled: true
                  }
                },
                scales: {
                  x: {
                    grid: {
                      color: '#e2e8f0'
                    },
                    ticks: {
                      color: '#64748b',
                      font: {
                        size: 12
                      }
                    },
                    border: {
                      display: false
                    }
                  },
                  y: {
                    beginAtZero: true,
                    max: 5,
                    ticks: {
                      stepSize: 1,
                      precision: 0,
                      color: '#64748b'
                    },
                    grid: {
                      color: '#e2e8f0'
                    },
                    border: {
                      display: false
                    }
                  }
                }
              }}
            />
          </Box>
        </Paper>
      </Box>

      {/* Upcoming deadlines and overdue tickets */}

      <Box className='dashboard-two-column bottom-dashboard-grid'>
        <Paper elevation={0} className='dashboard-panel'>
          <Box className='panel-header'>
            <Typography component='h2' className='panel-title'>
              Upcoming deadlines · next 14 days
            </Typography>
          </Box>

          <Box className='panel-body list-panel-body'>
            <TicketList tickets={upcomingTickets} onTicketClick={openTicket} />
          </Box>
        </Paper>

        <Paper elevation={0} className='dashboard-panel'>
          <Box className='panel-header'>
            <Typography component='h2' className='panel-title'>
              <AlarmOutlined />
              Overdue tickets
            </Typography>
          </Box>

          <Box className='panel-body list-panel-body'>
            <TicketList tickets={overdueTickets} onTicketClick={openTicket} />
          </Box>
        </Paper>
      </Box>
    </Box>
  )
}

export default MainDashboard
