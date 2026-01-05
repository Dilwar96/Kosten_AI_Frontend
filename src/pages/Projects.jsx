import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Box,
  Typography,
  Button,
  Grid,
  Card,
  CardContent,
  CardActions,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  IconButton,
  Chip,
} from '@mui/material';
import {
  Add,
  FolderOpen,
  Edit,
  Delete,
  Receipt,
} from '@mui/icons-material';
import {
  setProjects,
  addProject,
  deleteProject,
  setLoading,
  setError,
} from '../store/slices/projectSlice';
import { projectService } from '../services/projectService';
import ConfirmDialog from '../components/ConfirmDialog';

const Projects = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { projects, loading } = useSelector((state) => state.projects);

  const [openDialog, setOpenDialog] = useState(false);
  const [openConfirmDialog, setOpenConfirmDialog] = useState(false);
  const [projectToDelete, setProjectToDelete] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
  });

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    dispatch(setLoading(true));
    try {
      const data = await projectService.getAllProjects();
      dispatch(setProjects(Array.isArray(data) ? data : []));
    } catch (error) {
      dispatch(setError(error.response?.data?.message || 'Fehler beim Laden der Projekte'));
    }
  };

  const handleCreateProject = async () => {
    try {
      const newProject = await projectService.createProject(formData);
      dispatch(addProject(newProject));
      setOpenDialog(false);
      setFormData({ name: '', description: '' });
    } catch (error) {
      dispatch(setError(error.response?.data?.message || 'Fehler beim Erstellen des Projekts'));
    }
  };

  const handleDeleteProject = async (id) => {
    setProjectToDelete(id);
    setOpenConfirmDialog(true);
  };

  const handleConfirmDelete = async () => {
    if (!projectToDelete) return;

    try {
      await projectService.deleteProject(projectToDelete);
      dispatch(deleteProject(projectToDelete));
    } catch (error) {
      dispatch(setError(error.response?.data?.message || 'Fehler beim Löschen des Projekts'));
    } finally {
      setOpenConfirmDialog(false);
      setProjectToDelete(null);
    }
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Box>
          <Typography variant="h4" gutterBottom fontWeight="bold">
            Projekte
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Verwalten Sie Ihre Projekte und Rechnungen
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => setOpenDialog(true)}
          size="large"
        >
          Neues Projekt
        </Button>
      </Box>

      {!Array.isArray(projects) || projects.length === 0 ? (
        <Card sx={{ p: 4, textAlign: 'center' }}>
          <FolderOpen sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
          <Typography variant="h6" gutterBottom>
            Keine Projekte vorhanden
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Erstellen Sie Ihr erstes Projekt, um zu beginnen
          </Typography>
          <Button variant="contained" startIcon={<Add />} onClick={() => setOpenDialog(true)}>
            Projekt erstellen
          </Button>
        </Card>
      ) : (
        <Grid container spacing={3}>
          {projects.map((project) => (
            <Grid item xs={12} sm={6} md={4} key={project.id}>
              <Card
                sx={{
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  transition: 'transform 0.2s',
                  '&:hover': { transform: 'translateY(-4px)' },
                }}
              >
                <CardContent sx={{ flexGrow: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <FolderOpen sx={{ color: 'primary.main', mr: 1 }} />
                    <Typography variant="h6" component="div">
                      {project.name}
                    </Typography>
                  </Box>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    {project.description || 'Keine Beschreibung'}
                  </Typography>
                  <Chip
                    icon={<Receipt />}
                    label={`${project.invoiceCount || 0} Rechnungen`}
                    size="small"
                    color="primary"
                    variant="outlined"
                  />
                </CardContent>
                <CardActions sx={{ justifyContent: 'space-between', px: 2, pb: 2 }}>
                  <Button
                    size="small"
                    onClick={() => navigate(`/projects/${project.id}`)}
                  >
                    Details
                  </Button>
                  <Box>
                    <IconButton size="small" color="primary">
                      <Edit />
                    </IconButton>
                    <IconButton
                      size="small"
                      color="error"
                      onClick={() => handleDeleteProject(project.id)}
                    >
                      <Delete />
                    </IconButton>
                  </Box>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      <Dialog 
        open={openDialog} 
        onClose={() => setOpenDialog(false)} 
        maxWidth="sm" 
        fullWidth
        disableEnforceFocus
      >
        <DialogTitle>Neues Projekt erstellen</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="Projektname"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            sx={{ mt: 2, mb: 2 }}
            required
          />
          <TextField
            fullWidth
            label="Beschreibung"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            multiline
            rows={4}
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setOpenDialog(false)}>Abbrechen</Button>
          <Button
            variant="contained"
            onClick={handleCreateProject}
            disabled={!formData.name}
          >
            Erstellen
          </Button>
        </DialogActions>
      </Dialog>

      <ConfirmDialog
        open={openConfirmDialog}
        title="Projekt löschen"
        message="Möchten Sie dieses Projekt wirklich löschen? Diese Aktion kann nicht rückgängig gemacht werden."
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          setOpenConfirmDialog(false);
          setProjectToDelete(null);
        }}
      />
    </Container>
  );
};

export default Projects;
