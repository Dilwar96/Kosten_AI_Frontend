import { useState, useEffect, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Container,
  Box,
  Typography,
  Button,
  Paper,
  Grid,
  Card,
  CardContent,
  CardActions,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Divider,
} from '@mui/material';
import {
  Add,
  CloudUpload,
  Receipt as ReceiptIcon,
  Business,
  CalendarToday,
  AttachMoney,
} from '@mui/icons-material';
import {
  setInvoices,
  addInvoice,
  deleteInvoice,
  setLoading,
  setUploadProgress,
  setError,
} from '../store/slices/invoiceSlice';
import { setProjects } from '../store/slices/projectSlice';
import { invoiceService } from '../services/invoiceService';
import { projectService } from '../services/projectService';
import InvoiceActions from '../components/InvoiceActions';
import InvoiceUploadDialog from '../components/InvoiceUploadDialog';
import ConfirmDialog from '../components/ConfirmDialog';
import { useInvoiceActions } from '../hooks/useInvoiceActions';
import { useToast } from '../context/ToastContext';

const Invoices = () => {
  const dispatch = useDispatch();
  const { invoices, loading, uploadProgress } = useSelector((state) => state.invoices);
  const { projects } = useSelector((state) => state.projects);
  const { viewInvoice, downloadInvoice } = useInvoiceActions();
  const { showSuccess, showError } = useToast();

  const [openDialog, setOpenDialog] = useState(false);
  const [openEditDialog, setOpenEditDialog] = useState(false);
  const [openConfirmDialog, setOpenConfirmDialog] = useState(false);
  const [invoiceToDelete, setInvoiceToDelete] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [editFormData, setEditFormData] = useState({
    invoiceNumber: '',
    vendor: '',
    amount: '',
    invoiceDate: '',
    description: '',
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = useCallback(async () => {
    dispatch(setLoading(true));
    try {
      const [invoicesData, projectsData] = await Promise.all([
        invoiceService.getAllInvoices(),
        projectService.getAllProjects(),
      ]);
      dispatch(setInvoices(Array.isArray(invoicesData) ? invoicesData : []));
      dispatch(setProjects(Array.isArray(projectsData) ? projectsData : []));
    } catch (error) {
      const errorMsg = error.response?.data?.message || 'Fehler beim Laden der Daten';
      dispatch(setError(errorMsg));
      showError(errorMsg);
    }
  }, [dispatch, showError]);

  const handleFileChange = (e) => {
    setSelectedFile(e.target.files[0]);
  };

  const handleOpenDialog = () => {
    setOpenDialog(true);
    setSelectedFile(null);
    setSelectedProjectId('');
    dispatch(setUploadProgress(0));
  };

  const handleUpload = useCallback(async () => {
    if (!selectedFile || !selectedProjectId) return;

    try {
      const newInvoice = await invoiceService.uploadInvoice(
        selectedProjectId,
        selectedFile,
        (progressEvent) => {
          const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          dispatch(setUploadProgress(progress));
        }
      );
      dispatch(addInvoice(newInvoice));
      setOpenDialog(false);
      setSelectedFile(null);
      setSelectedProjectId('');
      dispatch(setUploadProgress(0));
      showSuccess('Rechnung erfolgreich hochgeladen!');
    } catch (error) {
      const errorMsg = error.response?.data?.message || 'Fehler beim Hochladen der Rechnung';
      dispatch(setError(errorMsg));
      showError(errorMsg);
    }
  }, [selectedFile, selectedProjectId, dispatch, showSuccess, showError]);

  const handleDeleteInvoice = useCallback(async (id) => {
    setInvoiceToDelete(id);
    setOpenConfirmDialog(true);
  }, []);

  const handleConfirmDelete = useCallback(async () => {
    if (!invoiceToDelete) return;

    try {
      await invoiceService.deleteInvoice(invoiceToDelete);
      dispatch(deleteInvoice(invoiceToDelete));
      showSuccess('Rechnung erfolgreich gelöscht!');
    } catch (error) {
      const errorMsg = error.response?.data?.message || 'Fehler beim Löschen der Rechnung';
      dispatch(setError(errorMsg));
      showError(errorMsg);
    } finally {
      setOpenConfirmDialog(false);
      setInvoiceToDelete(null);
    }
  }, [invoiceToDelete, dispatch, showSuccess, showError]);

  const handleViewInvoice = useCallback(async (invoiceId) => {
    try {
      await viewInvoice(invoiceId);
    } catch (error) {
      showError('Fehler beim Anzeigen der Rechnung');
    }
  }, [viewInvoice, showError]);

  const handleDownloadInvoice = useCallback(async (invoiceId, invoiceNumber) => {
    try {
      await downloadInvoice(invoiceId, invoiceNumber);
      showSuccess('Rechnung wird heruntergeladen...');
    } catch (error) {
      showError('Fehler beim Herunterladen der Rechnung');
    }
  }, [downloadInvoice, showSuccess, showError]);

  const handleOpenEditDialog = (invoice) => {
    setSelectedInvoice(invoice);
    setEditFormData({
      invoiceNumber: invoice.invoiceNumber || '',
      vendor: invoice.vendor || '',
      amount: invoice.amount || '',
      invoiceDate: invoice.invoiceDate || '',
      description: invoice.description || '',
    });
    setOpenEditDialog(true);
  };

  const handleEditChange = (e) => {
    setEditFormData({
      ...editFormData,
      [e.target.name]: e.target.value,
    });
  };

  const handleUpdateInvoice = useCallback(async () => {
    if (!selectedInvoice) return;

    try {
      const updatedInvoice = await invoiceService.updateInvoice(selectedInvoice.id, editFormData);
      loadData();
      setOpenEditDialog(false);
      setSelectedInvoice(null);
      showSuccess('Rechnung erfolgreich aktualisiert!');
    } catch (error) {
      const errorMsg = error.response?.data?.message || 'Fehler beim Aktualisieren der Rechnung';
      dispatch(setError(errorMsg));
      showError(errorMsg);
    }
  }, [selectedInvoice, editFormData, loadData, dispatch, showSuccess, showError]);

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ mb: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h4" fontWeight="bold">
            Rechnungen
          </Typography>
          <Button
            variant="contained"
            startIcon={<CloudUpload />}
            onClick={handleOpenDialog}
            size="large"
          >
            Rechnung hochladen
          </Button>
        </Box>
        <Typography variant="body1" color="text.secondary">
          Verwalten Sie Ihre hochgeladenen Rechnungen
        </Typography>
      </Box>

      {!Array.isArray(invoices) || invoices.length === 0 ? (
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <ReceiptIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
          <Typography variant="h6" gutterBottom>
            Keine Rechnungen vorhanden
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Laden Sie Ihre erste Rechnung hoch, um zu beginnen
          </Typography>
          <Button variant="contained" startIcon={<CloudUpload />} onClick={() => setOpenDialog(true)}>
            Rechnung hochladen
          </Button>
        </Paper>
      ) : (
        <Grid container spacing={3}>
          {invoices.map((invoice) => {
            const project = projects.find(p => p.id === invoice.projectId);
            return (
              <Grid item xs={12} sm={6} md={4} key={invoice.id}>
                <Card
                  sx={{
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      transform: 'translateY(-4px)',
                      boxShadow: 4,
                    },
                  }}
                >
                  <CardContent sx={{ flexGrow: 1, pb: 1 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', mb: 2 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <ReceiptIcon sx={{ color: 'primary.main', fontSize: 28 }} />
                        <Box>
                          <Typography variant="subtitle2" color="text.secondary" sx={{ fontSize: '0.75rem' }}>
                            Rechnungsnr.
                          </Typography>
                          <Typography variant="h6" fontWeight={600} sx={{ lineHeight: 1.2 }}>
                            {invoice.invoiceNumber || 'N/A'}
                          </Typography>
                        </Box>
                      </Box>
                      <Chip
                        label="Verarbeitet"
                        color="success"
                        size="small"
                        sx={{ fontWeight: 500 }}
                      />
                    </Box>

                    <Divider sx={{ my: 2 }} />

                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Business sx={{ color: 'text.secondary', fontSize: 18 }} />
                        <Box>
                          <Typography variant="caption" color="text.secondary" display="block">
                            Firma
                          </Typography>
                          <Typography variant="body2" fontWeight={500}>
                            {invoice.vendor || 'N/A'}
                          </Typography>
                        </Box>
                      </Box>

                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <CalendarToday sx={{ color: 'text.secondary', fontSize: 18 }} />
                        <Box>
                          <Typography variant="caption" color="text.secondary" display="block">
                            Datum
                          </Typography>
                          <Typography variant="body2" fontWeight={500}>
                            {invoice.invoiceDate || 'N/A'}
                          </Typography>
                        </Box>
                      </Box>

                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <AttachMoney sx={{ color: 'success.main', fontSize: 18 }} />
                        <Box>
                          <Typography variant="caption" color="text.secondary" display="block">
                            Betrag
                          </Typography>
                          <Typography variant="h6" fontWeight={700} color="success.main">
                            €{invoice.amount?.toFixed(2) || '0.00'}
                          </Typography>
                        </Box>
                      </Box>

                      {project && (
                        <Box sx={{ mt: 1 }}>
                          <Chip
                            label={project.name}
                            size="small"
                            variant="outlined"
                            color="primary"
                            sx={{ fontWeight: 500 }}
                          />
                        </Box>
                      )}
                    </Box>
                  </CardContent>

                  <Divider />

                  <CardActions sx={{ justifyContent: 'center', p: 1.5 }}>
                    <InvoiceActions
                      invoice={invoice}
                      onView={handleViewInvoice}
                      onDownload={handleDownloadInvoice}
                      onEdit={handleOpenEditDialog}
                      onDelete={handleDeleteInvoice}
                    />
                  </CardActions>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      )}

      <InvoiceUploadDialog
        open={openDialog}
        onClose={() => setOpenDialog(false)}
        onFileChange={handleFileChange}
        onUpload={handleUpload}
        selectedFile={selectedFile}
        uploadProgress={uploadProgress}
      >
        <TextField
          select
          fullWidth
          label="Projekt auswählen"
          value={selectedProjectId}
          onChange={(e) => setSelectedProjectId(e.target.value)}
          sx={{ mt: 2, mb: 2 }}
          required
        >
          {projects.map((project) => (
            <MenuItem key={project.id} value={project.id}>
              {project.name}
            </MenuItem>
          ))}
        </TextField>
      </InvoiceUploadDialog>

      {/* Edit Invoice Dialog */}
      <Dialog 
        open={openEditDialog} 
        onClose={() => setOpenEditDialog(false)} 
        maxWidth="sm" 
        fullWidth
        disableEnforceFocus
      >
        <DialogTitle>Rechnung bearbeiten</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="Rechnungsnummer"
            name="invoiceNumber"
            value={editFormData.invoiceNumber}
            onChange={handleEditChange}
            sx={{ mt: 2, mb: 2 }}
          />
          <TextField
            fullWidth
            label="Firma"
            name="vendor"
            value={editFormData.vendor}
            onChange={handleEditChange}
            sx={{ mb: 2 }}
          />
          <TextField
            fullWidth
            label="Betrag"
            name="amount"
            type="number"
            value={editFormData.amount}
            onChange={handleEditChange}
            sx={{ mb: 2 }}
          />
          <TextField
            fullWidth
            label="Rechnungsdatum"
            name="invoiceDate"
            type="date"
            value={editFormData.invoiceDate}
            onChange={handleEditChange}
            InputLabelProps={{ shrink: true }}
            sx={{ mb: 2 }}
          />
          <TextField
            fullWidth
            label="Beschreibung"
            name="description"
            value={editFormData.description}
            onChange={handleEditChange}
            multiline
            rows={3}
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setOpenEditDialog(false)}>Abbrechen</Button>
          <Button variant="contained" onClick={handleUpdateInvoice}>
            Speichern
          </Button>
        </DialogActions>
      </Dialog>

      <ConfirmDialog
        open={openConfirmDialog}
        title="Rechnung löschen"
        message="Möchten Sie diese Rechnung wirklich löschen? Diese Aktion kann nicht rückgängig gemacht werden."
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          setOpenConfirmDialog(false);
          setInvoiceToDelete(null);
        }}
      />
    </Container>
  );
};

export default Invoices;
