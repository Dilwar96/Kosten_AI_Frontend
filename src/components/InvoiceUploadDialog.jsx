import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  LinearProgress,
  Typography,
} from '@mui/material';
import { CloudUpload } from '@mui/icons-material';

const InvoiceUploadDialog = ({
  open,
  onClose,
  onFileChange,
  onUpload,
  selectedFile,
  uploadProgress,
  title = 'Rechnung hochladen',
  children,
}) => {
  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth disableEnforceFocus>
      <DialogTitle>{title}</DialogTitle>
      <DialogContent>
        {children}
        <Button
          variant="outlined"
          component="label"
          fullWidth
          startIcon={<CloudUpload />}
          sx={{ mt: 2, mb: 2 }}
        >
          Datei auswählen
          <input
            type="file"
            hidden
            accept=".pdf,.jpg,.jpeg,.png"
            onChange={onFileChange}
          />
        </Button>
        {selectedFile && (
          <Typography variant="body2" color="text.secondary">
            Ausgewählte Datei: {selectedFile.name}
          </Typography>
        )}
        {uploadProgress > 0 && uploadProgress < 100 && (
          <LinearProgress variant="determinate" value={uploadProgress} sx={{ mt: 2 }} />
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Abbrechen</Button>
        <Button
          onClick={onUpload}
          variant="contained"
          disabled={!selectedFile || uploadProgress > 0}
        >
          Hochladen
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default InvoiceUploadDialog;
