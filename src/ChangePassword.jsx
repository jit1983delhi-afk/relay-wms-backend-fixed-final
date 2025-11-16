import React, { useState } from "react";
import {
  Box,
  Typography,
  TextField,
  Button,
  Paper,
  Snackbar,
  Alert,
} from "@mui/material";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

export default function ChangePassword() {
  const navigate = useNavigate();
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "info" });

  const email = localStorage.getItem("relayUserId");

  const handleChangePassword = async () => {
    if (newPassword !== confirmPassword) {
      setSnackbar({ open: true, message: "Passwords do not match", severity: "error" });
      return;
    }

    try {
      const res = await fetch("https://relay-wms-backend.onrender.com/api/users/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, oldPassword, newPassword }),
      });
      const data = await res.json();

      if (res.ok) {
        setSnackbar({ open: true, message: "Password changed successfully!", severity: "success" });
        setTimeout(() => navigate("/login"), 1500);
      } else {
        setSnackbar({ open: true, message: data.message, severity: "error" });
      }
    } catch (err) {
      setSnackbar({ open: true, message: "Server error", severity: "error" });
    }
  };

  return (
    <Box
      sx={{
        height: "100vh",
        background: "linear-gradient(135deg, #f8fafc, #e8edf1)",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }}>
        <Paper elevation={4} sx={{ p: 4, width: 350, textAlign: "center", borderRadius: 2 }}>
          <Typography variant="h6" sx={{ mb: 3, color: "#1976D2", fontWeight: "bold" }}>
            Change Password
          </Typography>

          <TextField
            fullWidth
            type="password"
            label="Old Password"
            sx={{ mb: 2 }}
            value={oldPassword}
            onChange={(e) => setOldPassword(e.target.value)}
          />

          <TextField
            fullWidth
            type="password"
            label="New Password"
            sx={{ mb: 2 }}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />

          <TextField
            fullWidth
            type="password"
            label="Confirm New Password"
            sx={{ mb: 3 }}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />

          <Button
            variant="contained"
            fullWidth
            sx={{
              py: 1,
              backgroundColor: "#4CAF50",
              "&:hover": { backgroundColor: "#45a049" },
            }}
            onClick={handleChangePassword}
          >
            Update Password
          </Button>

          <Button
            variant="text"
            fullWidth
            sx={{ mt: 1, color: "#1976D2" }}
            onClick={() => navigate(-1)}
          >
            Back
          </Button>
        </Paper>
      </motion.div>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
          sx={{ width: "100%" }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
