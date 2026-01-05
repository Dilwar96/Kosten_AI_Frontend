import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
} from '@mui/material';
import { Warning } from '@mui/icons-material';

const ConfirmDialog = ({ open, title, message, onConfirm, onCancel }) => {
  return (
    <Dialog 
      open={open} 
      onClose={onCancel} 
      maxWidth="xs" 
      fullWidth 
      disableEnforceFocus
      PaperProps={{
        sx: {
          borderRadius: 2,
          boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
        }
      }}
    >
      <DialogTitle sx={{ pb: 1 }}>
        <Box display="flex" alignItems="center" gap={1.5}>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 40,
              height: 40,
              borderRadius: '50%',
              bgcolor: 'error.light',
              color: 'error.main',
            }}
          >
            <Warning />
          </Box>
          <Typography variant="h6" fontWeight={600}>
            {title}
          </Typography>
        </Box>
      </DialogTitle>
      <DialogContent sx={{ pt: 2 }}>
        <Typography color="text.secondary" sx={{ ml: 7 }}>
          {message}
        </Typography>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 3, gap: 1 }}>
        <Button 
          onClick={onCancel} 
          variant="outlined" 
          size="large"
          sx={{ 
            minWidth: 100,
            textTransform: 'none',
            fontWeight: 500,
          }}
        >
          Abbrechen
        </Button>
        <Button 
          onClick={onConfirm} 
          variant="contained" 
          color="error" 
          size="large"
          autoFocus
          sx={{ 
            minWidth: 100,
            textTransform: 'none',
            fontWeight: 600,
          }}
        >
          Löschen
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ConfirmDialog;
