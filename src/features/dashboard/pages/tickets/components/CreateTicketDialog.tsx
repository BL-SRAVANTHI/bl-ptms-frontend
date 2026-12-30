
import { useState, type FormEvent } from 'react';

import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Box,
  Typography,
  TextField,
  FormControl,
  Select,
  MenuItem,
  Button,
  IconButton
} from '@mui/material';

import { useTheme } from '@mui/material/styles';
import CloseIcon from '@mui/icons-material/Close';

import './CreateTicketDialog.css';

export interface NewTicket {
  id: number;
  number: string;
  project: string;
  projectCode: string;
  title: string;
  type: string;
  priority: string;
  status: string;
  assignee: string;
  dueDate: string;
  description: string;
  updated: string;
}

interface CreateTicketDialogProps {
  open: boolean;
  onClose: () => void;
  onCreate: (ticket: NewTicket) => void;
  nextNumbers?: {
    ATL: number;
    ORN: number;
  };
}

const projects = [
  {
    id: 'p1',
    name: 'Project Atlas',
    code: 'ATL',
    manager: 'Manager'
  },
  {
    id: 'p2',
    name: 'Project Orion',
    code: 'ORN',
    manager: 'Manager'
  }
];

const CreateTicketDialog = ({
  open,
  onClose,
  onCreate,
  nextNumbers = { ATL: 1, ORN: 1 }
}: CreateTicketDialogProps) => {
  const theme = useTheme();

  const [project, setProject] = useState('p1');
  const [title, setTitle] = useState('');
  const [type, setType] = useState('TASK');
  const [priority, setPriority] = useState('MEDIUM');
  const [dueDate, setDueDate] = useState('');
  const [description, setDescription] = useState('');

  const [errors, setErrors] = useState<{
    title?: string;
    dueDate?: string;
    description?: string;
  }>({});

  const selectedProject = projects.find(
    (item) => item.id === project
  ) ?? projects[0];

  const ticketNumber = `${selectedProject.code}-${
    nextNumbers[selectedProject.code as 'ATL' | 'ORN']
  }`;

  const today = new Date().toISOString().split('T')[0];

  const handleCreate = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const newErrors: {
      title?: string;
      dueDate?: string;
      description?: string;
    } = {};

    if (!title.trim()) {
      newErrors.title = 'Please enter a ticket title';
    }

    if (!dueDate) {
      newErrors.dueDate = 'Please select a due date';
    } else if (dueDate < today) {
      newErrors.dueDate = 'Due date cannot be in the past';
    }

    if (!description.trim()) {
      newErrors.description = 'Please enter a description';
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      return;
    }

    const newTicket: NewTicket = {
      id: Date.now(),
      number: ticketNumber,
      project: selectedProject.name,
      projectCode: selectedProject.code,
      title: title.trim(),
      type,
      priority,
      status: 'OPEN',
      assignee: 'Unassigned',
      dueDate,
      description: description.trim(),
      updated: new Date().toLocaleDateString('en-GB')
    };

    onCreate(newTicket);
    onClose();
  };

  const handleClose = () => {
    setErrors({});
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      fullWidth
      maxWidth="md"
      className="create-ticket-dialog"
      slotProps={{
        backdrop: {
          sx: {
            backgroundColor:
              theme.palette.mode === 'dark'
                ? 'rgba(0, 0, 0, 0.72)'
                : 'rgba(15, 23, 42, 0.48)'
          }
        },
        paper: {
          className: 'create-ticket-dialog-paper',
          sx: {
            width: '100%',
            maxWidth: '800px',
            maxHeight: 'calc(100% - 40px)',
            margin: '20px',
            overflow: 'hidden',
            borderRadius: '13px',
            backgroundColor: theme.palette.background.paper,
            color: theme.palette.text.primary,
            backgroundImage: 'none',
            opacity: 1,
            boxShadow: theme.shadows[12],
            isolation: 'isolate'
          }
        }
      }}
    >
      <Box
        component="form"
        onSubmit={handleCreate}
        className="create-ticket-form"
        sx={{
          backgroundColor: theme.palette.background.paper,
          color: theme.palette.text.primary
        }}
      >
        <DialogTitle
          className="create-ticket-title"
          sx={{
            backgroundColor: theme.palette.background.paper,
            color: theme.palette.text.primary,
            borderBottom: `1px solid ${theme.palette.divider}`
          }}
        >
          <Box>
            <Typography variant="h6" className="create-ticket-heading">
              Create ticket
            </Typography>

            <Typography
              variant="body2"
              className="create-ticket-subtitle"
              sx={{ color: theme.palette.text.secondary }}
            >
              Add a new ticket to your project
            </Typography>
          </Box>

          <IconButton
            onClick={handleClose}
            aria-label="Close dialog"
            sx={{
              color: theme.palette.text.secondary
            }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent
          className="create-ticket-content"
          sx={{
            backgroundColor: theme.palette.background.paper,
            color: theme.palette.text.primary
          }}
        >
          <Box className="create-ticket-fields">
            {/* Project */}
            <Box className="ticket-field project-select-field">
              <Typography className="ticket-field-label">
                Project
              </Typography>

              <FormControl fullWidth size="small">
                <Select
                  value={project}
                  onChange={(event) => setProject(event.target.value)}
                >
                  {projects.map((item) => (
                    <MenuItem key={item.id} value={item.id}>
                      {item.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>

            {/* Ticket number */}
            <Box className="ticket-field ticket-number-field">
              <Typography className="ticket-field-label">
                Ticket number
              </Typography>

              <TextField
                fullWidth
                size="small"
                value={ticketNumber}
                disabled
                className="generated-ticket-number"
              />
            </Box>

            {/* Title */}
            <Box className="ticket-field ticket-title-field">
              <Typography className="ticket-field-label">
                Title *
              </Typography>

              <TextField
                fullWidth
                size="small"
                placeholder="Enter ticket title"
                value={title}
                onChange={(event) => {
                  setTitle(event.target.value);
                  setErrors((previous) => ({
                    ...previous,
                    title: undefined
                  }));
                }}
                error={Boolean(errors.title)}
                helperText={errors.title}
              />
            </Box>

            {/* Type */}
            <Box className="ticket-field">
              <Typography className="ticket-field-label">
                Type
              </Typography>

              <FormControl fullWidth size="small">
                <Select
                  value={type}
                  onChange={(event) => setType(event.target.value)}
                >
                  <MenuItem value="TASK">Task</MenuItem>
                  <MenuItem value="BUG">Bug</MenuItem>
                  <MenuItem value="STORY">Story</MenuItem>
                  <MenuItem value="FEATURE">Feature</MenuItem>
                </Select>
              </FormControl>
            </Box>

            {/* Priority */}
            <Box className="ticket-field">
              <Typography className="ticket-field-label">
                Priority
              </Typography>

              <FormControl fullWidth size="small">
                <Select
                  value={priority}
                  onChange={(event) => setPriority(event.target.value)}
                >
                  <MenuItem value="LOW">Low</MenuItem>
                  <MenuItem value="MEDIUM">Medium</MenuItem>
                  <MenuItem value="HIGH">High</MenuItem>
                  <MenuItem value="CRITICAL">Critical</MenuItem>
                </Select>
              </FormControl>
            </Box>

            {/* Due date */}
            <Box className="ticket-field">
              <Typography className="ticket-field-label">
                Due date *
              </Typography>

              <TextField
                fullWidth
                size="small"
                type="date"
                value={dueDate}
                onChange={(event) => {
                  setDueDate(event.target.value);
                  setErrors((previous) => ({
                    ...previous,
                    dueDate: undefined
                  }));
                }}
                error={Boolean(errors.dueDate)}
                helperText={errors.dueDate}
                slotProps={{
                  htmlInput: {
                    min: today
                  }
                }}
              />
            </Box>

            {/* Description */}
            <Box className="ticket-field ticket-description-field">
              <Typography className="ticket-field-label">
                Description *
              </Typography>

              <TextField
                fullWidth
                multiline
                minRows={4}
                placeholder="Describe the ticket..."
                value={description}
                onChange={(event) => {
                  setDescription(event.target.value);
                  setErrors((previous) => ({
                    ...previous,
                    description: undefined
                  }));
                }}
                error={Boolean(errors.description)}
                helperText={errors.description}
              />
            </Box>
          </Box>
        </DialogContent>

        <DialogActions
          className="create-ticket-actions"
          sx={{
            backgroundColor: theme.palette.background.paper,
            borderTop: `1px solid ${theme.palette.divider}`
          }}
        >
          <Button
            variant="outlined"
            onClick={handleClose}
            className="cancel-ticket-button"
          >
            Cancel
          </Button>

          <Button
            type="submit"
            variant="contained"
            className="submit-ticket-button"
          >
            Create ticket
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
};

export default CreateTicketDialog;
