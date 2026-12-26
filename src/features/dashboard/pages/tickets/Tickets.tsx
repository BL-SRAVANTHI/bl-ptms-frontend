
import { useMemo, useState } from 'react';

import {
  Box,
  Typography,
  Button,
  TextField,
  InputAdornment,
  FormControl,
  Select,
  MenuItem,
  Paper,
  Chip,
  Avatar,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton
} from '@mui/material';

import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import CloseIcon from '@mui/icons-material/Close';
import ConfirmationNumberOutlinedIcon from '@mui/icons-material/ConfirmationNumberOutlined';

import CreateTicketDialog, {
  type NewTicket
} from './components/CreateTicketDialog';

import './Tickets.css';

type Ticket = NewTicket;

const initialTickets: Ticket[] = [
  {
    id: 1,
    number: 'ATL-116',
    project: 'Project Atlas',
    projectCode: 'ATL',
    title: 'Fix customer login authentication',
    type: 'BUG',
    priority: 'HIGH',
    status: 'IN_PROGRESS',
    assignee: 'Arjun Mehta',
    dueDate: '2027-01-05',
    description: 'Resolve authentication issues during customer login.',
    updated: '24/12/2026'
  },
  {
    id: 2,
    number: 'ATL-115',
    project: 'Project Atlas',
    projectCode: 'ATL',
    title: 'Implement customer registration',
    type: 'TASK',
    priority: 'MEDIUM',
    status: 'OPEN',
    assignee: 'Priya Sharma',
    dueDate: '2027-01-09',
    description: 'Implement the customer registration workflow.',
    updated: '23/12/2026'
  },
  {
    id: 3,
    number: 'ORN-211',
    project: 'Project Orion',
    projectCode: 'ORN',
    title: 'Inventory stock calculation error',
    type: 'BUG',
    priority: 'CRITICAL',
    status: 'BLOCKED',
    assignee: 'Rahul Kumar',
    dueDate: '2026-12-28',
    description: 'Stock calculations are incorrect after transfers.',
    updated: '24/12/2026'
  },
  {
    id: 4,
    number: 'ATL-114',
    project: 'Project Atlas',
    projectCode: 'ATL',
    title: 'Improve dashboard loading speed',
    type: 'IMPROVEMENT',
    priority: 'LOW',
    status: 'IN_REVIEW',
    assignee: 'Ananya Rao',
    dueDate: '2027-01-15',
    description: 'Improve dashboard rendering performance.',
    updated: '22/12/2026'
  },
  {
    id: 5,
    number: 'ORN-210',
    project: 'Project Orion',
    projectCode: 'ORN',
    title: 'Add warehouse support request',
    type: 'SUPPORT',
    priority: 'MEDIUM',
    status: 'OPEN',
    assignee: 'Arjun Mehta',
    dueDate: '2027-01-12',
    description: 'Add support for warehouse inventory requests.',
    updated: '21/12/2026'
  },
  {
    id: 6,
    number: 'ATL-113',
    project: 'Project Atlas',
    projectCode: 'ATL',
    title: 'Update order management page',
    type: 'TASK',
    priority: 'HIGH',
    status: 'DONE',
    assignee: 'Priya Sharma',
    dueDate: '2026-12-20',
    description: 'Update order management page and validation.',
    updated: '20/12/2026'
  },
  {
    id: 7,
    number: 'ORN-209',
    project: 'Project Orion',
    projectCode: 'ORN',
    title: 'Fix warehouse transfer validation',
    type: 'BUG',
    priority: 'HIGH',
    status: 'IN_PROGRESS',
    assignee: 'Rahul Kumar',
    dueDate: '2027-01-03',
    description: 'Fix validation when transferring stock.',
    updated: '23/12/2026'
  },
  {
    id: 8,
    number: 'ATL-112',
    project: 'Project Atlas',
    projectCode: 'ATL',
    title: 'Customer profile improvements',
    type: 'IMPROVEMENT',
    priority: 'LOW',
    status: 'OPEN',
    assignee: 'Ananya Rao',
    dueDate: '2027-01-18',
    description: 'Improve the customer profile interface.',
    updated: '19/12/2026'
  },
  {
    id: 9,
    number: 'ORN-208',
    project: 'Project Orion',
    projectCode: 'ORN',
    title: 'Inventory report generation',
    type: 'TASK',
    priority: 'MEDIUM',
    status: 'IN_REVIEW',
    assignee: 'Rahul Kumar',
    dueDate: '2027-01-08',
    description: 'Generate inventory reports.',
    updated: '22/12/2026'
  },
  {
    id: 10,
    number: 'ATL-111',
    project: 'Project Atlas',
    projectCode: 'ATL',
    title: 'Resolve OTP delivery issue',
    type: 'BUG',
    priority: 'CRITICAL',
    status: 'BLOCKED',
    assignee: 'Priya Sharma',
    dueDate: '2026-12-27',
    description: 'Investigate OTP delivery failures.',
    updated: '24/12/2026'
  },
  {
    id: 11,
    number: 'ORN-207',
    project: 'Project Orion',
    projectCode: 'ORN',
    title: 'Add stock notification feature',
    type: 'TASK',
    priority: 'MEDIUM',
    status: 'OPEN',
    assignee: 'Arjun Mehta',
    dueDate: '2027-01-20',
    description: 'Notify users when stock levels are low.',
    updated: '18/12/2026'
  },
  {
    id: 12,
    number: 'ATL-110',
    project: 'Project Atlas',
    projectCode: 'ATL',
    title: 'Update support articles',
    type: 'SUPPORT',
    priority: 'LOW',
    status: 'DONE',
    assignee: 'Ananya Rao',
    dueDate: '2026-12-18',
    description: 'Update customer support documentation.',
    updated: '17/12/2026'
  },
  {
    id: 13,
    number: 'ORN-206',
    project: 'Project Orion',
    projectCode: 'ORN',
    title: 'Fix stock receipt issue',
    type: 'BUG',
    priority: 'HIGH',
    status: 'IN_PROGRESS',
    assignee: 'Rahul Kumar',
    dueDate: '2027-01-06',
    description: 'Fix stock receipt processing.',
    updated: '24/12/2026'
  },
  {
    id: 14,
    number: 'ATL-109',
    project: 'Project Atlas',
    projectCode: 'ATL',
    title: 'Add invoice download option',
    type: 'TASK',
    priority: 'MEDIUM',
    status: 'OPEN',
    assignee: 'Priya Sharma',
    dueDate: '2027-01-14',
    description: 'Allow customers to download invoices.',
    updated: '20/12/2026'
  }
];

const statusLabels: Record<string, string> = {
  OPEN: 'Open',
  IN_PROGRESS: 'In progress',
  IN_REVIEW: 'In review',
  BLOCKED: 'Blocked',
  DONE: 'Done'
};

const priorityLabels: Record<string, string> = {
  LOW: 'Low',
  MEDIUM: 'Medium',
  HIGH: 'High',
  CRITICAL: 'Critical'
};

const typeLabels: Record<string, string> = {
  TASK: 'Task',
  BUG: 'Bug',
  IMPROVEMENT: 'Improvement',
  SUPPORT: 'Support'
};

const getInitials = (name: string) => {
  if (name === 'Unassigned') return '?';

  return name
    .split(' ')
    .map(part => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
};

const formatDate = (date: string) => {
  if (!date) return '-';

  return new Date(`${date}T00:00:00`).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
};

const Tickets = () => {
  const [tickets, setTickets] = useState<Ticket[]>(initialTickets);

  const [search, setSearch] = useState('');
  const [projectFilter, setProjectFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [assigneeFilter, setAssigneeFilter] = useState('all');

  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(12);

  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);

  // Used to reset CreateTicketDialog whenever it opens
  const [dialogKey, setDialogKey] = useState(0);

  const [nextNumbers, setNextNumbers] = useState({
    ATL: 117,
    ORN: 212
  });

  // Open a fresh Create Ticket dialog
  const handleOpenCreateTicket = () => {
    setDialogKey(previous => previous + 1);
    setCreateDialogOpen(true);
  };

  // Create ticket and update ticket number
  const handleCreateTicket = (ticket: NewTicket) => {
    setTickets(previous => [ticket, ...previous]);

    setNextNumbers(previous => ({
      ...previous,
      [ticket.projectCode]: previous[
        ticket.projectCode as 'ATL' | 'ORN'
      ] + 1
    }));

    setPage(0);
  };

  const filteredTickets = useMemo(() => {
    return tickets.filter(ticket => {
      const searchText = search.toLowerCase().trim();

      const matchesSearch =
        !searchText ||
        ticket.number.toLowerCase().includes(searchText) ||
        ticket.title.toLowerCase().includes(searchText) ||
        ticket.project.toLowerCase().includes(searchText) ||
        ticket.assignee.toLowerCase().includes(searchText);

      const matchesProject =
        projectFilter === 'all' ||
        ticket.projectCode === projectFilter;

      const matchesStatus =
        statusFilter === 'all' ||
        ticket.status === statusFilter;

      const matchesPriority =
        priorityFilter === 'all' ||
        ticket.priority === priorityFilter;

      const matchesType =
        typeFilter === 'all' ||
        ticket.type === typeFilter;

      const matchesAssignee =
        assigneeFilter === 'all' ||
        ticket.assignee === assigneeFilter;

      return (
        matchesSearch &&
        matchesProject &&
        matchesStatus &&
        matchesPriority &&
        matchesType &&
        matchesAssignee
      );
    });
  }, [
    tickets,
    search,
    projectFilter,
    statusFilter,
    priorityFilter,
    typeFilter,
    assigneeFilter
  ]);

  const paginatedTickets = filteredTickets.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  const handleFilterChange = (setter: (value: string) => void) => {
    return (value: string) => {
      setter(value);
      setPage(0);
    };
  };

  const handleResetFilters = () => {
    setSearch('');
    setProjectFilter('all');
    setStatusFilter('all');
    setPriorityFilter('all');
    setTypeFilter('all');
    setAssigneeFilter('all');
    setPage(0);
  };

  const statusClass = (status: string) =>
    `ticket-status-chip status-${status.toLowerCase().replace('_', '-')}`;

  const priorityClass = (priority: string) =>
    `ticket-priority priority-${priority.toLowerCase()}`;

  const uniqueAssignees = Array.from(
    new Set(tickets.map(ticket => ticket.assignee))
  );

  const openCount = tickets.filter(t => t.status === 'OPEN').length;
  const progressCount = tickets.filter(t => t.status === 'IN_PROGRESS').length;
  const blockedCount = tickets.filter(t => t.status === 'BLOCKED').length;
  const completedCount = tickets.filter(t => t.status === 'DONE').length;

  return (
    <Box className='tickets-page'>

      {/* Page Header */}

      <Box className='tickets-page-head'>
        <Box className='tickets-breadcrumb'>
          <button type='button'>Home</button>
          <span>/</span>
          <span>Tickets</span>
        </Box>

        <Box className='tickets-heading-row'>
          <Box>
            <Typography component='h1' className='tickets-title'>
              Tickets
            </Typography>

            <Typography className='tickets-subtitle'>
              Manage and track project tickets across your workspace
            </Typography>
          </Box>

          <Button
            variant='contained'
            startIcon={<AddIcon />}
            onClick={handleOpenCreateTicket}
            className='create-ticket-page-button'
          >
            Create ticket
          </Button>
        </Box>
      </Box>

      {/* Summary Cards */}

      <Box className='ticket-summary-grid'>
        <Paper elevation={0} className='ticket-summary-card'>
          <Box>
            <Typography className='ticket-summary-label'>
              Total tickets
            </Typography>
            <Typography className='ticket-summary-value'>
              {tickets.length}
            </Typography>
          </Box>
          <Box className='ticket-summary-icon summary-total'>
            <ConfirmationNumberOutlinedIcon />
          </Box>
        </Paper>

        <Paper elevation={0} className='ticket-summary-card'>
          <Box>
            <Typography className='ticket-summary-label'>
              Open
            </Typography>
            <Typography className='ticket-summary-value'>
              {openCount}
            </Typography>
          </Box>
          <Box className='ticket-summary-icon summary-open'>
            <ConfirmationNumberOutlinedIcon />
          </Box>
        </Paper>

        <Paper elevation={0} className='ticket-summary-card'>
          <Box>
            <Typography className='ticket-summary-label'>
              In progress
            </Typography>
            <Typography className='ticket-summary-value'>
              {progressCount}
            </Typography>
          </Box>
          <Box className='ticket-summary-icon summary-progress'>
            <ConfirmationNumberOutlinedIcon />
          </Box>
        </Paper>

        <Paper elevation={0} className='ticket-summary-card'>
          <Box>
            <Typography className='ticket-summary-label'>
              Blocked
            </Typography>
            <Typography className='ticket-summary-value'>
              {blockedCount}
            </Typography>
          </Box>
          <Box className='ticket-summary-icon summary-blocked'>
            <ConfirmationNumberOutlinedIcon />
          </Box>
        </Paper>

        <Paper elevation={0} className='ticket-summary-card'>
          <Box>
            <Typography className='ticket-summary-label'>
              Completed
            </Typography>
            <Typography className='ticket-summary-value'>
              {completedCount}
            </Typography>
          </Box>
          <Box className='ticket-summary-icon summary-completed'>
            <ConfirmationNumberOutlinedIcon />
          </Box>
        </Paper>
      </Box>

      {/* Filters */}

      <Paper elevation={0} className='tickets-filter-panel'>
        <Box className='tickets-filter-heading'>
          <Typography className='tickets-filter-title'>
            Tickets list
          </Typography>

          <Typography className='tickets-count'>
            {filteredTickets.length} tickets
          </Typography>
        </Box>

        <Box className='tickets-filters'>
          <TextField
            size='small'
            placeholder='Search tickets...'
            value={search}
            onChange={event =>
              handleFilterChange(setSearch)(event.target.value)
            }
            className='tickets-search'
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

          <FormControl size='small' className='ticket-filter-control'>
            <Select
              value={projectFilter}
              onChange={event =>
                handleFilterChange(setProjectFilter)(event.target.value)
              }
            >
              <MenuItem value='all'>All projects</MenuItem>
              <MenuItem value='ATL'>Project Atlas</MenuItem>
              <MenuItem value='ORN'>Project Orion</MenuItem>
            </Select>
          </FormControl>

          <FormControl size='small' className='ticket-filter-control'>
            <Select
              value={statusFilter}
              onChange={event =>
                handleFilterChange(setStatusFilter)(event.target.value)
              }
            >
              <MenuItem value='all'>All status</MenuItem>
              <MenuItem value='OPEN'>Open</MenuItem>
              <MenuItem value='IN_PROGRESS'>In progress</MenuItem>
              <MenuItem value='IN_REVIEW'>In review</MenuItem>
              <MenuItem value='BLOCKED'>Blocked</MenuItem>
              <MenuItem value='DONE'>Done</MenuItem>
            </Select>
          </FormControl>

          <FormControl size='small' className='ticket-filter-control'>
            <Select
              value={priorityFilter}
              onChange={event =>
                handleFilterChange(setPriorityFilter)(event.target.value)
              }
            >
              <MenuItem value='all'>All priorities</MenuItem>
              <MenuItem value='LOW'>Low</MenuItem>
              <MenuItem value='MEDIUM'>Medium</MenuItem>
              <MenuItem value='HIGH'>High</MenuItem>
              <MenuItem value='CRITICAL'>Critical</MenuItem>
            </Select>
          </FormControl>

          <FormControl size='small' className='ticket-filter-control'>
            <Select
              value={typeFilter}
              onChange={event =>
                handleFilterChange(setTypeFilter)(event.target.value)
              }
            >
              <MenuItem value='all'>All types</MenuItem>
              <MenuItem value='TASK'>Task</MenuItem>
              <MenuItem value='BUG'>Bug</MenuItem>
              <MenuItem value='IMPROVEMENT'>Improvement</MenuItem>
              <MenuItem value='SUPPORT'>Support</MenuItem>
            </Select>
          </FormControl>

          <FormControl size='small' className='ticket-filter-control'>
            <Select
              value={assigneeFilter}
              onChange={event =>
                handleFilterChange(setAssigneeFilter)(event.target.value)
              }
            >
              <MenuItem value='all'>All assignees</MenuItem>
              {uniqueAssignees.map(name => (
                <MenuItem key={name} value={name}>
                  {name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <Button
            className='reset-ticket-filters'
            onClick={handleResetFilters}
          >
            Reset filters
          </Button>
        </Box>
      </Paper>

      {/* Tickets Table */}

      <Paper elevation={0} className='tickets-table-panel'>
        <TableContainer>
          <Table className='tickets-table'>
            <TableHead>
              <TableRow>
                <TableCell>Ticket</TableCell>
                <TableCell>Project</TableCell>
                <TableCell>Type</TableCell>
                <TableCell>Priority</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Assignee</TableCell>
                <TableCell>Due date</TableCell>
                <TableCell>Updated</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {paginatedTickets.map(ticket => (
                <TableRow
                  key={ticket.id}
                  hover
                  onClick={() => setSelectedTicket(ticket)}
                  className='ticket-table-row'
                >
                  <TableCell>
                    <Box className='ticket-name-cell'>
                      <Typography className='ticket-number'>
                        {ticket.number}
                      </Typography>
                      <Typography className='ticket-name'>
                        {ticket.title}
                      </Typography>
                    </Box>
                  </TableCell>

                  <TableCell>
                    <Typography className='ticket-project-name'>
                      {ticket.project}
                    </Typography>
                  </TableCell>

                  <TableCell>
                    <span className='ticket-type-text'>
                      {typeLabels[ticket.type] || ticket.type}
                    </span>
                  </TableCell>

                  <TableCell>
                    <Chip
                      size='small'
                      label={priorityLabels[ticket.priority] || ticket.priority}
                      className={priorityClass(ticket.priority)}
                    />
                  </TableCell>

                  <TableCell>
                    <Chip
                      size='small'
                      label={statusLabels[ticket.status] || ticket.status}
                      className={statusClass(ticket.status)}
                    />
                  </TableCell>

                  <TableCell>
                    <Box className='ticket-assignee'>
                      <Avatar className='ticket-avatar'>
                        {getInitials(ticket.assignee)}
                      </Avatar>
                      <Typography>{ticket.assignee}</Typography>
                    </Box>
                  </TableCell>

                  <TableCell>
                    <Typography className='ticket-date'>
                      {formatDate(ticket.dueDate)}
                    </Typography>
                  </TableCell>

                  <TableCell>
                    <Typography className='ticket-date'>
                      {ticket.updated}
                    </Typography>
                  </TableCell>
                </TableRow>
              ))}

              {paginatedTickets.length === 0 && (
                <TableRow>
                  <TableCell colSpan={8}>
                    <Box className='tickets-empty-state'>
                      <ConfirmationNumberOutlinedIcon />
                      <Typography>No tickets found</Typography>
                      <Typography>
                        Try changing your search or filters.
                      </Typography>
                    </Box>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>

        <TablePagination
          component='div'
          count={filteredTickets.length}
          page={page}
          onPageChange={(_, newPage) => setPage(newPage)}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={event => {
            setRowsPerPage(Number(event.target.value));
            setPage(0);
          }}
          rowsPerPageOptions={[12, 25, 50]}
        />
      </Paper>

      {/* Ticket Details Dialog */}

      <Dialog
        open={selectedTicket !== null}
        onClose={() => setSelectedTicket(null)}
        fullWidth
        maxWidth='sm'
      >
        {selectedTicket && (
          <>
            <DialogTitle className='ticket-detail-title'>
              <Box>
                <Typography className='ticket-detail-number'>
                  {selectedTicket.number}
                </Typography>
                <Typography className='ticket-detail-heading'>
                  {selectedTicket.title}
                </Typography>
              </Box>

              <IconButton
                size='small'
                onClick={() => setSelectedTicket(null)}
              >
                <CloseIcon />
              </IconButton>
            </DialogTitle>

            <DialogContent className='ticket-detail-content'>
              <Box className='ticket-detail-grid'>
                <Box>
                  <Typography className='ticket-detail-label'>
                    Project
                  </Typography>
                  <Typography>{selectedTicket.project}</Typography>
                </Box>

                <Box>
                  <Typography className='ticket-detail-label'>
                    Type
                  </Typography>
                  <Typography>
                    {typeLabels[selectedTicket.type]}
                  </Typography>
                </Box>

                <Box>
                  <Typography className='ticket-detail-label'>
                    Priority
                  </Typography>
                  <Chip
                    size='small'
                    label={priorityLabels[selectedTicket.priority]}
                    className={priorityClass(selectedTicket.priority)}
                  />
                </Box>

                <Box>
                  <Typography className='ticket-detail-label'>
                    Status
                  </Typography>
                  <Chip
                    size='small'
                    label={statusLabels[selectedTicket.status]}
                    className={statusClass(selectedTicket.status)}
                  />
                </Box>

                <Box>
                  <Typography className='ticket-detail-label'>
                    Assignee
                  </Typography>
                  <Typography>{selectedTicket.assignee}</Typography>
                </Box>

                <Box>
                  <Typography className='ticket-detail-label'>
                    Due date
                  </Typography>
                  <Typography>
                    {formatDate(selectedTicket.dueDate)}
                  </Typography>
                </Box>
              </Box>

              <Typography className='ticket-detail-label description-label'>
                Description
              </Typography>

              <Typography className='ticket-detail-description'>
                {selectedTicket.description}
              </Typography>
            </DialogContent>

            <DialogActions>
              <Button
                onClick={() => setSelectedTicket(null)}
                color='inherit'
              >
                Close
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>

      {/* Create Ticket Dialog */}

      <CreateTicketDialog
        key={dialogKey}
        open={createDialogOpen}
        onClose={() => setCreateDialogOpen(false)}
        onCreate={handleCreateTicket}
        nextNumbers={nextNumbers}
      />

    </Box>
  );
};

export default Tickets;
