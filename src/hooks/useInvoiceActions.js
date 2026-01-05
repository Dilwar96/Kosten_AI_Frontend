import { useDispatch } from 'react-redux';
import { invoiceService } from '../services/invoiceService';
import { setError } from '../store/slices/invoiceSlice';

export const useInvoiceActions = () => {
  const dispatch = useDispatch();

  const viewInvoice = async (invoiceId) => {
    try {
      const response = await invoiceService.getInvoiceImage(invoiceId);
      const blob = new Blob([response], { type: 'image/jpeg' });
      const url = URL.createObjectURL(blob);
      window.open(url, '_blank');
      setTimeout(() => URL.revokeObjectURL(url), 100);
    } catch (error) {
      console.error('Fehler beim Laden der Rechnung:', error);
      dispatch(setError('Fehler beim Laden der Rechnung'));
      throw error;
    }
  };

  const downloadInvoice = async (invoiceId, invoiceNumber) => {
    try {
      const response = await invoiceService.getInvoiceImage(invoiceId);
      const blob = new Blob([response], { type: 'image/jpeg' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `rechnung_${invoiceNumber || invoiceId}.jpg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(url), 100);
    } catch (error) {
      console.error('Fehler beim Herunterladen der Rechnung:', error);
      dispatch(setError('Fehler beim Herunterladen der Rechnung'));
      throw error;
    }
  };

  return {
    viewInvoice,
    downloadInvoice,
  };
};
