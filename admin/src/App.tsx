import React, { useState } from 'react';
import {
  ThemeProvider,
  createTheme,
  CssBaseline,
  Box,
  Drawer,
  AppBar,
  Toolbar,
  Typography,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Grid,
  Card,
  CardContent,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Chip,
  Button,
  TextField,
} from '@mui/material';
import DashboardIcon from '@mui/icons-material/Dashboard';
import PeopleIcon from '@mui/icons-material/People';
import NotificationsActiveIcon from '@mui/icons-material/NotificationsActive';
import AnalyticsIcon from '@mui/icons-material/Analytics';
import SecurityIcon from '@mui/icons-material/Security';

const darkTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: { main: '#6366f1' },
    secondary: { main: '#06b6d4' },
    background: { default: '#0b0f19', paper: '#151c2c' },
  },
  typography: {
    fontFamily: 'Inter, sans-serif',
  },
});

export default function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'users' | 'notifications' | 'analytics'>('dashboard');

  const [notificationTitle, setNotificationTitle] = useState('');
  const [notificationBody, setNotificationBody] = useState('');

  const users = [
    { id: '1', name: 'Alex Johnson', username: 'alexj', email: 'alex@example.com', status: 'Active', role: 'User' },
    { id: '2', name: 'Sophia Chen', username: 'sophiac', email: 'sophia@example.com', status: 'Active', role: 'Admin' },
    { id: '3', name: 'Michael Smith', username: 'msmith', email: 'mike@example.com', status: 'Blocked', role: 'User' },
  ];

  return (
    <ThemeProvider theme={darkTheme}>
      <CssBaseline />
      <Box sx={{ display: 'flex' }}>
        <AppBar position="fixed" sx={{ zIndex: (theme) => theme.zIndex.drawer + 1, backgroundColor: '#111827' }}>
          <Toolbar>
            <Typography variant="h6" noWrap component="div" sx={{ fontWeight: 'bold', color: '#6366f1' }}>
              PULSE CHAT — Admin Control Center
            </Typography>
          </Toolbar>
        </AppBar>

        <Drawer
          variant="permanent"
          sx={{
            width: 240,
            flexShrink: 0,
            [`& .MuiDrawer-paper`]: { width: 240, boxSizing: 'border-box', backgroundColor: '#151c2c' },
          }}
        >
          <Toolbar />
          <Box sx={{ overflow: 'auto', mt: 2 }}>
            <List>
              <ListItem disablePadding>
                <ListItemButton selected={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')}>
                  <ListItemIcon><DashboardIcon color="primary" /></ListItemIcon>
                  <ListItemText primary="Dashboard" />
                </ListItemButton>
              </ListItem>

              <ListItem disablePadding>
                <ListItemButton selected={activeTab === 'users'} onClick={() => setActiveTab('users')}>
                  <ListItemIcon><PeopleIcon color="primary" /></ListItemIcon>
                  <ListItemText primary="User Management" />
                </ListItemButton>
              </ListItem>

              <ListItem disablePadding>
                <ListItemButton selected={activeTab === 'notifications'} onClick={() => setActiveTab('notifications')}>
                  <ListItemIcon><NotificationsActiveIcon color="primary" /></ListItemIcon>
                  <ListItemText primary="Push Broadcast" />
                </ListItemButton>
              </ListItem>

              <ListItem disablePadding>
                <ListItemButton selected={activeTab === 'analytics'} onClick={() => setActiveTab('analytics')}>
                  <ListItemIcon><AnalyticsIcon color="primary" /></ListItemIcon>
                  <ListItemText primary="Analytics" />
                </ListItemButton>
              </ListItem>
            </List>
          </Box>
        </Drawer>

        <Box component="main" sx={{ flexGrow: 1, p: 3, mt: 8 }}>
          {activeTab === 'dashboard' && (
            <Box>
              <Typography variant="h5" sx={{ fontWeight: 'bold', mb: 3 }}>System Analytics & Status</Typography>
              <Grid container spacing={3}>
                <Grid item xs={12} sm={6} md={3}>
                  <Card sx={{ borderRadius: 3 }}>
                    <CardContent>
                      <Typography color="text.secondary" gutterBottom>Total Registered Users</Typography>
                      <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#6366f1' }}>12,840</Typography>
                    </CardContent>
                  </Card>
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <Card sx={{ borderRadius: 3 }}>
                    <CardContent>
                      <Typography color="text.secondary" gutterBottom>Active Online Sockets</Typography>
                      <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#10b981' }}>1,492</Typography>
                    </CardContent>
                  </Card>
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <Card sx={{ borderRadius: 3 }}>
                    <CardContent>
                      <Typography color="text.secondary" gutterBottom>Messages Delivered Today</Typography>
                      <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#06b6d4' }}>148,920</Typography>
                    </CardContent>
                  </Card>
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <Card sx={{ borderRadius: 3 }}>
                    <CardContent>
                      <Typography color="text.secondary" gutterBottom>Storage Media Used</Typography>
                      <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#f59e0b' }}>42.8 GB</Typography>
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>
            </Box>
          )}

          {activeTab === 'users' && (
            <Box>
              <Typography variant="h5" sx={{ fontWeight: 'bold', mb: 3 }}>User Management</Typography>
              <Card sx={{ borderRadius: 3 }}>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Name</TableCell>
                      <TableCell>Username</TableCell>
                      <TableCell>Email</TableCell>
                      <TableCell>Role</TableCell>
                      <TableCell>Status</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {users.map((row) => (
                      <TableRow key={row.id}>
                        <TableCell>{row.name}</TableCell>
                        <TableCell>{row.username}</TableCell>
                        <TableCell>{row.email}</TableCell>
                        <TableCell><Chip label={row.role} size="small" color={row.role === 'Admin' ? 'primary' : 'default'} /></TableCell>
                        <TableCell><Chip label={row.status} size="small" color={row.status === 'Active' ? 'success' : 'error'} /></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Card>
            </Box>
          )}

          {activeTab === 'notifications' && (
            <Box sx={{ maxWidth: 600 }}>
              <Typography variant="h5" sx={{ fontWeight: 'bold', mb: 3 }}>Broadcast Push Notification</Typography>
              <Card sx={{ borderRadius: 3, p: 3 }}>
                <TextField
                  fullWidth
                  label="Notification Title"
                  value={notificationTitle}
                  onChange={(e) => setNotificationTitle(e.target.value)}
                  sx={{ mb: 2 }}
                />
                <TextField
                  fullWidth
                  multiline
                  rows={4}
                  label="Message Body"
                  value={notificationBody}
                  onChange={(e) => setNotificationBody(e.target.value)}
                  sx={{ mb: 3 }}
                />
                <Button variant="contained" color="primary" fullWidth size="large">
                  Send Broadcast Push
                </Button>
              </Card>
            </Box>
          )}

          {activeTab === 'analytics' && (
            <Box>
              <Typography variant="h5" sx={{ fontWeight: 'bold', mb: 3 }}>Server & Socket Performance</Typography>
              <Card sx={{ borderRadius: 3, p: 3 }}>
                <Typography variant="body1" sx={{ mb: 1 }}>Server CPU Usage: 14%</Typography>
                <Typography variant="body1" sx={{ mb: 1 }}>Memory Usage: 420MB / 4096MB</Typography>
                <Typography variant="body1">Database Connection Pool: 8/20 Active</Typography>
              </Card>
            </Box>
          )}
        </Box>
      </Box>
    </ThemeProvider>
  );
}
