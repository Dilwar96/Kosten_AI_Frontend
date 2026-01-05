import { useEffect, useCallback, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Grid,
  Typography,
  Box,
  Paper,
  CardActionArea,
} from '@mui/material';
import {
  FolderOpen,
  Receipt,
  AttachMoney,
  TrendingUp,
} from '@mui/icons-material';
import { setProjects } from '../store/slices/projectSlice';
import { setInvoices } from '../store/slices/invoiceSlice';
import { projectService } from '../services/projectService';
import { invoiceService } from '../services/invoiceService';
import StatCard from '../components/StatCard';
import { useToast } from '../context/ToastContext';

const Dashboard = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { projects } = useSelector((state) => state.projects);
  const { invoices } = useSelector((state) => state.invoices);
  const { showError } = useToast();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = useCallback(async () => {
    try {
      const [projectsData, invoicesData] = await Promise.all([
        projectService.getAllProjects(),
        invoiceService.getAllInvoices(),
      ]);
      dispatch(setProjects(Array.isArray(projectsData) ? projectsData : []));
      dispatch(setInvoices(Array.isArray(invoicesData) ? invoicesData : []));
    } catch (error) {
      console.error('Fehler beim Laden der Daten:', error);
      showError('Fehler beim Laden der Dashboard-Daten');
    }
  }, [dispatch, showError]);

  const invoiceList = useMemo(() => Array.isArray(invoices) ? invoices : [], [invoices]);
  const totalAmount = useMemo(() => invoiceList.reduce((sum, inv) => sum + (inv.amount || 0), 0), [invoiceList]);
  const avgAmount = useMemo(() => invoiceList.length > 0 ? totalAmount / invoiceList.length : 0, [totalAmount, invoiceList.length]);

  const stats = [
    {
      title: 'Projekte',
      value: projects.length,
      icon: <FolderOpen sx={{ fontSize: 40 }} />,
      color: 'primary.main',
      path: '/projects',
    },
    {
      title: 'Rechnungen',
      value: invoiceList.length,
      icon: <Receipt sx={{ fontSize: 40 }} />,
      color: 'secondary.main',
      path: '/invoices',
    },
    {
      title: 'Gesamtbetrag',
      value: `€${totalAmount.toFixed(2)}`,
      icon: <AttachMoney sx={{ fontSize: 40 }} />,
      color: 'success.main',
      path: '/invoices',
    },
    {
      title: 'Durchschnitt',
      value: `€${avgAmount.toFixed(2)}`,
      icon: <TrendingUp sx={{ fontSize: 40 }} />,
      color: 'info.main',
      path: '/invoices',
    },
  ];

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" gutterBottom fontWeight="bold">
          Dashboard
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Übersicht über Ihre Projekte und Rechnungen
        </Typography>
      </Box>

      <Grid container spacing={3}>
        <Grid item xs={12} sm={6} md={3}>
          <CardActionArea
            onClick={() => navigate('/projects')}
            sx={{
              height: '100%',
              transition: 'transform 0.2s',
              '&:hover': { transform: 'translateY(-4px)' },
            }}
          >
            <StatCard
              icon={FolderOpen}
              value={projects.length}
              label="Projekte"
              iconBgColor="primary.light"
            />
          </CardActionArea>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <CardActionArea
            onClick={() => navigate('/invoices')}
            sx={{
              height: '100%',
              transition: 'transform 0.2s',
              '&:hover': { transform: 'translateY(-4px)' },
            }}
          >
            <StatCard
              icon={Receipt}
              value={invoiceList.length}
              label="Rechnungen"
              iconBgColor="secondary.light"
            />
          </CardActionArea>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <CardActionArea
            onClick={() => navigate('/invoices')}
            sx={{
              height: '100%',
              transition: 'transform 0.2s',
              '&:hover': { transform: 'translateY(-4px)' },
            }}
          >
            <StatCard
              icon={AttachMoney}
              value={`€${totalAmount.toFixed(2)}`}
              label="Gesamtbetrag"
              iconBgColor="success.light"
            />
          </CardActionArea>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <CardActionArea
            onClick={() => navigate('/invoices')}
            sx={{
              height: '100%',
              transition: 'transform 0.2s',
              '&:hover': { transform: 'translateY(-4px)' },
            }}
          >
            <StatCard
              icon={TrendingUp}
              value={`€${avgAmount.toFixed(2)}`}
              label="Durchschnitt"
              iconBgColor="info.light"
            />
          </CardActionArea>
        </Grid>
      </Grid>

      <Box sx={{ mt: 4 }}>
        <Typography variant="h5" gutterBottom fontWeight="bold" sx={{ mb: 3 }}>
          Letzte Aktivitäten
        </Typography>
        <Paper sx={{ p: 3 }}>
          {invoiceList.length === 0 ? (
            <Typography variant="body1" color="text.secondary" textAlign="center">
              Noch keine Rechnungen vorhanden. Laden Sie Ihre erste Rechnung hoch!
            </Typography>
          ) : (
            <Box>
              {invoiceList.slice(0, 5).map((invoice) => (
                <Box
                  key={invoice.id}
                  sx={{
                    py: 2,
                    borderBottom: '1px solid',
                    borderColor: 'divider',
                    '&:last-child': { borderBottom: 'none' },
                  }}
                >
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Box>
                      <Typography variant="body1" fontWeight="medium">
                        {invoice.vendor || 'Rechnung'}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {invoice.invoiceNumber}
                      </Typography>
                    </Box>
                    <Typography variant="h6" color="primary">
                      €{invoice.amount?.toFixed(2) || '0.00'}
                    </Typography>
                  </Box>
                </Box>
              ))}
            </Box>
          )}
        </Paper>
      </Box>
    </Container>
  );
};

export default Dashboard;
