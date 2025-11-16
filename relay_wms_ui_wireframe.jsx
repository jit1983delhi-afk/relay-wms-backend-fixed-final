import React from 'react'
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'
import { Card, CardContent, Typography, Box, AppBar, Toolbar, Drawer, List, ListItem, ListItemText, CssBaseline, Button } from '@mui/material'

const drawerWidth = 220

function Layout({ children, role }) {
  const menu = role === 'admin'
    ? [
        { text: 'Dashboard', path: '/admin' },
        { text: 'Warehouses', path: '/admin/warehouses' },
        { text: 'Orders', path: '/admin/orders' },
        { text: 'Reports', path: '/admin/reports' }
      ]
    : [
        { text: 'Dashboard', path: '/warehouse' },
        { text: 'Orders', path: '/warehouse/orders' },
        { text: 'POD Upload', path: '/warehouse/pod' }
      ]

  return (
    <Box sx={{ display: 'flex' }}>
      <CssBaseline />
      <AppBar position="fixed" sx={{ zIndex: 1201, background: '#1976D2' }}>
        <Toolbar sx={{ justifyContent: 'space-between' }}>
          <Typography variant="h6">Relay WMS ({role})</Typography>
          <Button color="inherit">Logout</Button>
        </Toolbar>
      </AppBar>

      <Drawer
        variant="permanent"
        sx={{
          width: drawerWidth,
          [`& .MuiDrawer-paper`]: { width: drawerWidth, boxSizing: 'border-box', mt: 8 }
        }}
      >
        <List>
          {menu.map((m) => (
            <ListItem button key={m.text} component={Link} to={m.path}>
              <ListItemText primary={m.text} />
            </ListItem>
          ))}
        </List>
      </Drawer>

      <Box component="main" sx={{ flexGrow: 1, p: 3, mt: 8, ml: `${drawerWidth}px`, background: '#F9FAFB', minHeight: '100vh' }}>
        {children}
      </Box>
    </Box>
  )
}

function KpiCard({ title, value }) {
  return (
    <Card sx={{ minWidth: 200, m: 1 }}>
      <CardContent>
        <Typography variant="subtitle1" gutterBottom>{title}</Typography>
        <Typography variant="h5">{value}</Typography>
      </CardContent>
    </Card>
  )
}

function AdminDashboard() {
  return (
    <Layout role="admin">
      <Typography variant="h5" sx={{ mb: 2 }}>Admin Dashboard</Typography>
      <Box sx={{ display: 'flex', flexWrap: 'wrap' }}>
        <KpiCard title="Total Orders" value="523" />
        <KpiCard title="Pending Deliveries" value="41" />
        <KpiCard title="Active Warehouses" value="9" />
        <KpiCard title="Total Revenue" value="₹2.3M" />
      </Box>
      <Typography variant="h6" sx={{ mt: 4 }}>Recent Orders</Typography>
      <Box sx={{ mt: 2, background: '#fff', borderRadius: 2, p: 2 }}>
        <Typography>📦 Orders table placeholder (DataGrid will appear here)</Typography>
      </Box>
    </Layout>
  )
}

function WarehouseDashboard() {
  return (
    <Layout role="warehouse">
      <Typography variant="h5" sx={{ mb: 2 }}>Warehouse Dashboard</Typography>
      <Box sx={{ display: 'flex', flexWrap: 'wrap' }}>
        <KpiCard title="Pending Orders" value="12" />
        <KpiCard title="Completed Orders" value="48" />
      </Box>
      <Typography variant="h6" sx={{ mt: 4 }}>Assigned Orders</Typography>
      <Box sx={{ mt: 2, background: '#fff', borderRadius: 2, p: 2 }}>
        <Typography>📦 Warehouse order table placeholder (DataGrid will appear here)</Typography>
      </Box>
    </Layout>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/admin/*" element={<AdminDashboard />} />
        <Route path="/warehouse/*" element={<WarehouseDashboard />} />
      </Routes>
    </BrowserRouter>
  )
}
