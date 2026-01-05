import api from './api';

export const invoiceService = {
  getAllInvoices: async () => {
    const response = await api.get('/invoices?page=0&size=1000');
    // Backend returns a Page object, extract the content array
    return response.data.content || response.data;
  },

  getInvoiceById: async (id) => {
    const response = await api.get(`/invoices/${id}`);
    return response.data;
  },

  getInvoicesByProject: async (projectId) => {
    const response = await api.get(`/invoices/project/${projectId}`);
    return response.data;
  },

  uploadInvoice: async (projectId, file, onUploadProgress) => {
    const formData = new FormData();
    formData.append('file', file);

    const response = await api.post(`/invoices/upload/${projectId}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress,
    });
    return response.data;
  },

  updateInvoice: async (id, invoiceData) => {
    const response = await api.put(`/invoices/${id}`, invoiceData);
    return response.data;
  },

  deleteInvoice: async (id) => {
    const response = await api.delete(`/invoices/${id}`);
    return response.data;
  },

  getInvoiceImage: async (id) => {
    const response = await api.get(`/invoices/${id}/download`, {
      responseType: 'arraybuffer',
    });
    return response.data;
  },
};
