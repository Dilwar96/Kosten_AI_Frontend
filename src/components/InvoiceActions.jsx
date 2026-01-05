import { IconButton, Box } from '@mui/material';
import { Visibility, Download, Edit, Delete } from '@mui/icons-material';

const InvoiceActions = ({ 
  invoice, 
  onView, 
  onDownload, 
  onEdit, 
  onDelete,
  showView = true,
  showDownload = true,
  showEdit = true,
  showDelete = true,
}) => {
  return (
    <Box sx={{ display: 'flex', gap: 1 }}>
      {showView && (
        <IconButton
          size="small"
          color="primary"
          onClick={() => onView(invoice.id)}
          title="Rechnung anzeigen"
        >
          <Visibility />
        </IconButton>
      )}
      {showDownload && (
        <IconButton
          size="small"
          color="primary"
          onClick={() => onDownload(invoice.id, invoice.invoiceNumber)}
          title="Rechnung herunterladen"
        >
          <Download />
        </IconButton>
      )}
      {showEdit && (
        <IconButton
          size="small"
          color="primary"
          onClick={() => onEdit(invoice)}
          title="Rechnung bearbeiten"
        >
          <Edit />
        </IconButton>
      )}
      {showDelete && (
        <IconButton
          size="small"
          color="error"
          onClick={() => onDelete(invoice.id)}
          title="Rechnung löschen"
        >
          <Delete />
        </IconButton>
      )}
    </Box>
  );
};

export default InvoiceActions;
