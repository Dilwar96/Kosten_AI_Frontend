import { useState, useEffect, useCallback, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Container,
  Box,
  Typography,
  Button,
  Paper,
  Grid,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Divider,
} from '@mui/material';
import {
  ArrowBack,
  Edit,
  Delete,
  CloudUpload,
  Receipt,
  AttachMoney,
  TrendingUp,
} from '@mui/icons-material';
import { setCurrentProject } from '../store/slices/projectSlice';
import { setInvoices, addInvoice, setUploadProgress } from '../store/slices/invoiceSlice';
import { projectService } from '../services/projectService';
import { invoiceService } from '../services/invoiceService';
import StatCard from '../components/StatCard';
import InvoiceActions from '../components/InvoiceActions';
import InvoiceUploadDialog from '../components/InvoiceUploadDialog';
import ConfirmDialog from '../components/ConfirmDialog';
import { useInvoiceActions } from '../hooks/useInvoiceActions';
import { useToast } from '../context/ToastContext';

const ProjectDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { currentProject } = useSelector((state) => state.projects);
  const { uploadProgress } = useSelector((state) => state.invoices);
  const { viewInvoice, downloadInvoice } = useInvoiceActions();
  const { showSuccess, showError } = useToast();

  const [projectInvoices, setProjectInvoices] = useState([]);
  const [openUploadDialog, setOpenUploadDialog] = useState(false);
  const [openEditDialog, setOpenEditDialog] = useState(false);
  const [openConfirmDialog, setOpenConfirmDialog] = useState(false);
  const [invoiceToDelete, setInvoiceToDelete] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [editFormData, setEditFormData] = useState({
    invoiceNumber: '',
    vendor: '',
    amount: '',
    invoiceDate: '',
    description: '',
  });

  useEffect(() => {
    loadProjectData();
  }, [id]);

  const loadProjectData = useCallback(async () => {
    try {
      const [projectData, invoicesData] = await Promise.all([
        projectService.getProjectById(id),
        invoiceService.getInvoicesByProject(id),
      ]);
      dispatch(setCurrentProject(projectData));
      setProjectInvoices(Array.isArray(invoicesData) ? invoicesData : []);
    } catch (error) {
      console.error('Fehler beim Laden der Projektdaten:', error);
      showError('Fehler beim Laden der Projektdaten');
      try {
        const projectData = await projectService.getProjectById(id);
        dispatch(setCurrentProject(projectData));
        setProjectInvoices([]);
      } catch (projectError) {
        console.error('Fehler beim Laden des Projekts:', projectError);
      }
    }
  }, [id, dispatch, showError]);

  const handleFileChange = (e) => {
    setSelectedFile(e.target.files[0]);
  };

  const handleOpenUploadDialog = () => {
    setOpenUploadDialog(true);
    setSelectedFile(null);
    dispatch(setUploadProgress(0));
  };

  const handleUpload = useCallback(async () => {
    if (!selectedFile) return;

    try {
      const newInvoice = await invoiceService.uploadInvoice(
        id,
        selectedFile,
        (progressEvent) => {
          const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          dispatch(setUploadProgress(progress));
        }
      );
      dispatch(addInvoice(newInvoice));
      setProjectInvoices([...projectInvoices, newInvoice]);
      setOpenUploadDialog(false);
      setSelectedFile(null);
      dispatch(setUploadProgress(0));
      showSuccess('Rechnung erfolgreich hochgeladen!');
    } catch (error) {
      console.error('Fehler beim Hochladen:', error);
      showError('Fehler beim Hochladen der Rechnung');
    }
  }, [selectedFile, id, projectInvoices, dispatch, showSuccess, showError]);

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
      setProjectInvoices(
        projectInvoices.map((inv) => (inv.id === selectedInvoice.id ? updatedInvoice : inv))
      );
      setOpenEditDialog(false);
      setSelectedInvoice(null);
      showSuccess('Rechnung erfolgreich aktualisiert!');
    } catch (error) {
      console.error('Fehler beim Aktualisieren:', error);
      showError('Fehler beim Aktualisieren der Rechnung');
    }
  }, [selectedInvoice, editFormData, projectInvoices, showSuccess, showError]);

  const handleDeleteInvoice = useCallback(async (invoiceId) => {
    setInvoiceToDelete(invoiceId);
    setOpenConfirmDialog(true);
  }, []);

  const handleConfirmDelete = useCallback(async () => {
    if (!invoiceToDelete) return;

    try {
      await invoiceService.deleteInvoice(invoiceToDelete);
      setProjectInvoices(projectInvoices.filter((inv) => inv.id !== invoiceToDelete));
      showSuccess('Rechnung erfolgreich gelöscht!');
    } catch (error) {
      console.error('Fehler beim Löschen:', error);
      showError('Fehler beim Löschen der Rechnung');
    } finally {
      setOpenConfirmDialog(false);
      setInvoiceToDelete(null);
    }
  }, [invoiceToDelete, projectInvoices, showSuccess, showError]);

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

  const invoiceList = useMemo(() => Array.isArray(projectInvoices) ? projectInvoices : [], [projectInvoices]);
  const totalAmount = useMemo(() => invoiceList.reduce((sum, inv) => sum + (inv.amount || 0), 0), [invoiceList]);
  const avgAmount = useMemo(() => invoiceList.length > 0 ? totalAmount / invoiceList.length : 0, [totalAmount, invoiceList.length]);

  if (!currentProject) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <Typography>Projekt wird geladen...</Typography>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ mb: 4 }}>
        <Button
          startIcon={<ArrowBack />}
          onClick={() => navigate('/projects')}
          sx={{ mb: 2 }}
        >
          Zurück zu Projekten
        </Button>
        
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box>
            <Typography variant="h4" gutterBottom fontWeight="bold">
              {currentProject.name}
            </Typography>
            <Typography variant="body1" color="text.secondary">
              {currentProject.description || 'Keine Beschreibung'}
            </Typography>
          </Box>
          <Box>
            <IconButton color="primary">
              <Edit />
            </IconButton>
            <IconButton color="error">
              <Delete />
            </IconButton>
          </Box>
        </Box>
      </Box>

      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={4}>
          <StatCard
            icon={Receipt}
            value={invoiceList.length}
            label="Rechnungen"
            iconBgColor="primary.light"
          />
        </Grid>

        <Grid item xs={12} md={4}>
          <StatCard
            icon={AttachMoney}
            value={`€${totalAmount.toFixed(2)}`}
            label="Gesamtbetrag"
            iconBgColor="success.light"
          />
        </Grid>

        <Grid item xs={12} md={4}>
          <StatCard
            icon={TrendingUp}
            value={`€${avgAmount.toFixed(2)}`}
            label="Durchschnitt"
            iconBgColor="info.light"
          />
        </Grid>
      </Grid>

      <Paper sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h5" fontWeight="bold">
            Rechnungen
          </Typography>
          <Button
            variant="contained"
            startIcon={<CloudUpload />}
            onClick={handleOpenUploadDialog}
          >
            Rechnung hochladen
          </Button>
        </Box>

        <Divider sx={{ mb: 3 }} />

        {invoiceList.length === 0 ? (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <Receipt sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" gutterBottom>
              Keine Rechnungen vorhanden
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Laden Sie Ihre erste Rechnung für dieses Projekt hoch
            </Typography>
            <Button
              variant="contained"
              startIcon={<CloudUpload />}
              onClick={handleOpenUploadDialog}
            >
              Rechnung hochladen
            </Button>
          </Box>
        ) : (
          <Box>
            {invoiceList.map((invoice, index) => (
              <Box
                key={invoice.id}
                sx={{
                  py: 2,
                  borderBottom: index < invoiceList.length - 1 ? '1px solid' : 'none',
                  borderColor: 'divider',
                }}
              >
                <Grid container spacing={2} alignItems="center">
                  <Grid item xs={12} sm={4}>
                    <Typography variant="body1" fontWeight="medium">
                      {invoice.vendor || 'N/A'}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {invoice.invoiceNumber || 'N/A'}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={3}>
                    <Typography variant="body2" color="text.secondary">
                      Datum: {invoice.invoiceDate || 'N/A'}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={3}>
                    <Typography variant="h6" color="primary">
                      €{invoice.amount?.toFixed(2) || '0.00'}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={2}>
                    <InvoiceActions
                      invoice={invoice}
                      onView={handleViewInvoice}
                      onDownload={handleDownloadInvoice}
                      onEdit={handleOpenEditDialog}
                      onDelete={handleDeleteInvoice}
                    />
                  </Grid>
                </Grid>
              </Box>
            ))}
          </Box>
        )}
      </Paper>

      {/* Upload Dialog */}
      <InvoiceUploadDialog
        open={openUploadDialog}
        onClose={() => setOpenUploadDialog(false)}
        onFileChange={handleFileChange}
        onUpload={handleUpload}
        selectedFile={selectedFile}
        uploadProgress={uploadProgress}
      />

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

export default ProjectDetails;
