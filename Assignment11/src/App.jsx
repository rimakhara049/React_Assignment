import React, { useState, useMemo } from "react";
import {
  Container, Grid, Paper, Typography, TextField, MenuItem,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Chip
} from "@mui/material";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from "recharts";
import { ORDERS_DATA } from "./data/ordersData";

const STATUS_COLORS = {
  Completed: "#2e7d32",
  Processing: "#0288d1",
  Pending: "#ed6c02",
  Cancelled: "#d32f2f",
};

const CHIP_COLOR_MAP = {
  Completed: "success",
  Processing: "info",
  Pending: "warning",
  Cancelled: "error",
};

export default function App() {
  const [category, setCategory] = useState("All");
  const [status, setStatus] = useState("All");
  const [startDate, setStartDate] = useState("2026-08-01");
  const [endDate, setEndDate] = useState("2026-08-31");

  const filteredOrders = useMemo(() => {
    return ORDERS_DATA.filter((order) => {
      const matchCat = category === "All" || order.category === category;
      const matchStatus = status === "All" || order.status === status;
      const matchStart = !startDate || order.date >= startDate;
      const matchEnd = !endDate || order.date <= endDate;
      return matchCat && matchStatus && matchStart && matchEnd;
    });
  }, [category, status, startDate, endDate]);

  const kpis = useMemo(() => {
    const validOrders = filteredOrders.filter((o) => o.status !== "Cancelled");
    const revenue = validOrders.reduce((sum, o) => sum + o.amount, 0);
    const sales = validOrders.length;
    const totalOrders = filteredOrders.length;
    const uniqueCustomers = new Set(filteredOrders.map((o) => o.customer)).size;
    return { revenue, sales, totalOrders, uniqueCustomers };
  }, [filteredOrders]);

  const trendData = useMemo(() => {
    const grouped = {};
    filteredOrders.forEach((o) => {
      if (!grouped[o.date]) grouped[o.date] = { date: o.date, revenue: 0, sales: 0 };
      if (o.status !== "Cancelled") {
        grouped[o.date].revenue += o.amount;
        grouped[o.date].sales += 1;
      }
    });
    return Object.values(grouped).sort((a, b) => a.date.localeCompare(b.date));
  }, [filteredOrders]);

  const pieData = useMemo(() => {
    const counts = { Completed: 0, Processing: 0, Pending: 0, Cancelled: 0 };
    filteredOrders.forEach((o) => {
      counts[o.status] = (counts[o.status] || 0) + 1;
    });
    return Object.entries(counts)
      .filter(([, value]) => value > 0)
      .map(([name, value]) => ({ name, value }));
  }, [filteredOrders]);

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <Typography variant="h4" fontWeight="bold" gutterBottom>
        Order Management Analytics Dashboard
      </Typography>

      {/* Filters */}
      <Paper sx={{ p: 2, mb: 3, display: "flex", gap: 2, flexWrap: "wrap" }}>
        <TextField
          select label="Category" size="small" value={category}
          onChange={(e) => setCategory(e.target.value)} sx={{ minWidth: 160 }}
        >
          {["All", "Electronics", "Apparel", "Home", "Books"].map((c) => (
            <MenuItem key={c} value={c}>{c}</MenuItem>
          ))}
        </TextField>

        <TextField
          select label="Order Status" size="small" value={status}
          onChange={(e) => setStatus(e.target.value)} sx={{ minWidth: 160 }}
        >
          {["All", "Completed", "Processing", "Pending", "Cancelled"].map((s) => (
            <MenuItem key={s} value={s}>{s}</MenuItem>
          ))}
        </TextField>

        <TextField
          type="date" label="Start Date" size="small" slotProps={{ inputLabel: { shrink: true } }}
          value={startDate} onChange={(e) => setStartDate(e.target.value)}
        />
        <TextField
          type="date" label="End Date" size="small" slotProps={{ inputLabel: { shrink: true } }}
          value={endDate} onChange={(e) => setEndDate(e.target.value)}
        />
      </Paper>

      {/* KPI Summary Widgets */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        {[
          { label: "Total Revenue", value: `$${kpis.revenue.toLocaleString()}` },
          { label: "Completed/Active Sales", value: kpis.sales },
          { label: "Total Orders", value: kpis.totalOrders },
          { label: "Active Customers", value: kpis.uniqueCustomers },
        ].map((widget, idx) => (
          <Grid size={{ xs: 12, sm: 6, md: 3 }} key={idx}>
            <Paper sx={{ p: 3, textAlign: "center" }} elevation={2}>
              <Typography variant="subtitle2" color="text.secondary">
                {widget.label}
              </Typography>
              <Typography variant="h4" fontWeight="bold" sx={{ mt: 1 }}>
                {widget.value}
              </Typography>
            </Paper>
          </Grid>
        ))}
      </Grid>

      {/* Charts */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, md: 7 }}>
          <Paper sx={{ p: 3, height: 350 }}>
            <Typography variant="h6" gutterBottom>Revenue & Sales Trend</Typography>
            <ResponsiveContainer width="100%" height="88%">
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis yAxisId="left" />
                <YAxis yAxisId="right" orientation="right" />
                <Tooltip />
                <Legend />
                <Line yAxisId="left" type="monotone" dataKey="revenue" stroke="#1976d2" name="Revenue ($)" strokeWidth={2} />
                <Line yAxisId="right" type="monotone" dataKey="sales" stroke="#2e7d32" name="Sales Count" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, md: 5 }}>
          <Paper sx={{ p: 3, height: 350 }}>
            <Typography variant="h6" gutterBottom>Order Status Distribution</Typography>
            <ResponsiveContainer width="100%" height="88%">
              <PieChart>
                <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label>
                  {pieData.map((entry) => (
                    <Cell key={entry.name} fill={STATUS_COLORS[entry.name]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>
      </Grid>

      {/* Recent Orders Table */}
      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom>Recent Orders</Typography>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Order ID</TableCell>
                <TableCell>Customer</TableCell>
                <TableCell>Category</TableCell>
                <TableCell>Date</TableCell>
                <TableCell>Amount</TableCell>
                <TableCell>Status</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredOrders.map((row) => (
                <TableRow key={row.id}>
                  <TableCell>{row.id}</TableCell>
                  <TableCell>{row.customer}</TableCell>
                  <TableCell>{row.category}</TableCell>
                  <TableCell>{row.date}</TableCell>
                  <TableCell>${row.amount}</TableCell>
                  <TableCell>
                    <Chip label={row.status} color={CHIP_COLOR_MAP[row.status]} size="small" />
                  </TableCell>
                </TableRow>
              ))}
              {filteredOrders.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} align="center">No orders match the selected filters.</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </Container>
  );
}