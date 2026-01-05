# KostenAI Frontend

Moderne React-Webanwendung für intelligente Rechnungs- und Projektverwaltung mit KI-Unterstützung.

## 🚀 Technologie-Stack

- **React 19.2.0** - UI-Framework
- **Vite 7.2.4** - Build-Tool & Dev-Server
- **Material-UI 6.2.0** - Komponenten-Bibliothek
- **Redux Toolkit 2.5.0** - State Management
- **React Router 7.2.0** - Routing
- **Axios 1.7.9** - HTTP-Client
- **React-Toastify** - Toast-Benachrichtigungen

## 📋 Voraussetzungen

- Node.js 18+ oder höher
- npm 9+ oder yarn 1.22+
- KostenAI Backend läuft auf `http://localhost:8080`

## ⚙️ Installation

### 1. Repository klonen
```bash
git clone <repository-url>
cd Kosten-ai-frontend
```

### 2. Dependencies installieren
```bash
npm install
```

### 3. Umgebungsvariablen

Erstellen Sie eine `.env` Datei im Root-Verzeichnis:

```env
VITE_API_URL=http://localhost:8080/api
```

## 🏃 Ausführung

### Entwicklungsmodus
```bash
npm run dev
```
Die Anwendung läuft auf `http://localhost:3000`

### Production Build
```bash
npm run build
```
Build-Dateien werden im `dist/` Ordner erstellt.

### Preview Production Build
```bash
npm run preview
```

## 📂 Projektstruktur

```
Kosten-ai-frontend/
├── public/                    # Statische Assets
├── src/
│   ├── assets/               # Bilder, Icons, etc.
│   ├── components/           # Wiederverwendbare Komponenten
│   │   ├── ConfirmDialog.jsx
│   │   ├── InvoiceActions.jsx
│   │   ├── InvoiceUploadDialog.jsx
│   │   ├── MainLayout.jsx
│   │   ├── ProtectedRoute.jsx
│   │   └── StatCard.jsx
│   ├── context/              # React Context
│   │   └── ToastContext.jsx
│   ├── hooks/                # Custom Hooks
│   │   └── useInvoiceActions.js
│   ├── pages/                # Seiten-Komponenten
│   │   ├── Dashboard.jsx
│   │   ├── Invoices.jsx
│   │   ├── Login.jsx
│   │   ├── ProjectDetails.jsx
│   │   ├── Projects.jsx
│   │   └── Register.jsx
│   ├── services/             # API Services
│   │   ├── api.js
│   │   ├── authService.js
│   │   ├── invoiceService.js
│   │   └── projectService.js
│   ├── store/                # Redux Store
│   │   ├── slices/
│   │   │   ├── authSlice.js
│   │   │   ├── invoiceSlice.js
│   │   │   └── projectSlice.js
│   │   └── store.js
│   ├── theme/                # Material-UI Theme
│   │   └── theme.js
│   ├── App.jsx               # Haupt-App-Komponente
│   ├── App.css
│   ├── main.jsx              # Entry Point
│   └── index.css
├── .env                      # Umgebungsvariablen
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

## ✨ Hauptfunktionen

### 🔐 Authentifizierung
- Benutzerregistrierung mit Validierung
- Login mit JWT-Token-Verwaltung
- Automatische Token-Erneuerung
- Geschützte Routen

### 📊 Dashboard
- Übersicht über Projekte und Rechnungen
- Statistiken (Anzahl, Gesamtbetrag, Durchschnitt)
- Schnellzugriff auf wichtige Funktionen
- Klickbare Statistik-Karten

### 🗂️ Projektverwaltung
- Projekte erstellen, bearbeiten, löschen
- Projekt-Details mit zugeordneten Rechnungen
- Projekt-spezifische Statistiken
- Responsive Grid-Layout

### 🧾 Rechnungsverwaltung
- Rechnungen hochladen (automatische KI-Analyse)
- Rechnungen anzeigen, bearbeiten, löschen
- Rechnungsbilder ansehen und herunterladen
- Upload-Fortschrittsanzeige
- Projekt-Zuordnung

### 🎨 UI/UX Features
- Modernes Material Design
- Responsive Layout (Desktop, Tablet, Mobile)
- Dark/Light Theme Support
- Toast-Benachrichtigungen
- Bestätigungs-Dialoge
- Loading-States
- Fehlerbehandlung

## 🔧 Entwicklung

### Verfügbare Scripts

| Script | Beschreibung |
|--------|--------------|
| `npm run dev` | Startet Entwicklungsserver |
| `npm run build` | Erstellt Production Build |
| `npm run preview` | Vorschau des Production Builds |
| `npm run lint` | Lint-Prüfung |

### Code-Struktur & Best Practices

#### Custom Hooks
```javascript
// hooks/useInvoiceActions.js
export const useInvoiceActions = () => {
  const viewInvoice = async (invoiceId) => { /* ... */ };
  const downloadInvoice = async (invoiceId, name) => { /* ... */ };
  return { viewInvoice, downloadInvoice };
};
```

#### Redux Store
```javascript
// Slices für verschiedene Features
- authSlice: Authentifizierung & Benutzerdaten
- projectSlice: Projektverwaltung
- invoiceSlice: Rechnungsverwaltung
```

#### API Services
```javascript
// services/api.js
// Axios-Instanz mit Interceptors
- Automatisches Hinzufügen von Auth-Header
- Fehlerbehandlung
- Token-Verwaltung
```

### State Management

**Redux Toolkit** wird verwendet für:
- Globaler Application State
- Asynchrone API-Calls mit `createAsyncThunk`
- Immutable State Updates

**Local State** wird verwendet für:
- Komponenten-spezifischer State
- Form-Daten
- UI-State (Dialoge, etc.)

### Styling

**Material-UI** mit Custom Theme:
```javascript
// theme/theme.js
- Primärfarbe: #1976d2 (Blau)
- Sekundärfarbe: #dc004e (Pink)
- Custom Spacing & Typography
- Responsive Breakpoints
```

## 🔌 API-Integration

### Axios Konfiguration

```javascript
// services/api.js
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor - Auth Token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response Interceptor - Error Handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Redirect to login
    }
    return Promise.reject(error);
  }
);
```

### Service Layer

```javascript
// services/projectService.js
export const projectService = {
  getAllProjects: () => api.get('/projects'),
  getProjectById: (id) => api.get(`/projects/${id}`),
  createProject: (data) => api.post('/projects', data),
  updateProject: (id, data) => api.put(`/projects/${id}`, data),
  deleteProject: (id) => api.delete(`/projects/${id}`),
};
```

## 🎨 Komponenten-Bibliothek

### Wiederverwendbare Komponenten

#### StatCard
```jsx
<StatCard
  icon={Receipt}
  value={42}
  label="Rechnungen"
  iconBgColor="primary.light"
/>
```

#### InvoiceActions
```jsx
<InvoiceActions
  invoice={invoice}
  onView={handleView}
  onDownload={handleDownload}
  onEdit={handleEdit}
  onDelete={handleDelete}
/>
```

#### ConfirmDialog
```jsx
<ConfirmDialog
  open={open}
  title="Löschen bestätigen"
  message="Wirklich löschen?"
  onConfirm={handleConfirm}
  onCancel={handleCancel}
/>
```

## 🚀 Performance-Optimierungen

### Implementiert
- `React.memo` für Komponenten
- `useCallback` für Event-Handler
- `useMemo` für berechnete Werte
- Code-Splitting mit React Router
- Lazy Loading für Komponenten
- Vite für schnelle Builds

### Best Practices
```javascript
// useMemo für teure Berechnungen
const totalAmount = useMemo(
  () => invoices.reduce((sum, inv) => sum + inv.amount, 0),
  [invoices]
);

// useCallback für Callbacks
const handleDelete = useCallback(
  async (id) => { /* ... */ },
  [dispatch]
);
```

## 🔒 Sicherheit

- JWT-Token in localStorage
- Automatisches Token-Refresh
- Protected Routes
- CSRF-Protection (Backend)
- Input-Validierung
- XSS-Protection

## 🎯 Routing

```javascript
// App.jsx
<Routes>
  <Route path="/login" element={<Login />} />
  <Route path="/register" element={<Register />} />
  <Route element={<ProtectedRoute />}>
    <Route element={<MainLayout />}>
      <Route path="/" element={<Dashboard />} />
      <Route path="/projects" element={<Projects />} />
      <Route path="/projects/:id" element={<ProjectDetails />} />
      <Route path="/invoices" element={<Invoices />} />
    </Route>
  </Route>
</Routes>
```

## 📱 Responsive Design

### Breakpoints (Material-UI)
- **xs**: 0px
- **sm**: 600px (Tablets)
- **md**: 900px (Small Laptops)
- **lg**: 1200px (Desktops)
- **xl**: 1536px (Large Screens)

## 🐛 Debugging

### Browser DevTools
- React DevTools Extension
- Redux DevTools Extension
- Network-Tab für API-Calls

### Console Logs
```javascript
// Entwicklungsmodus aktiviert automatisch Logs
if (import.meta.env.DEV) {
  console.log('Debug Info');
}
```

## 🔧 Build & Deployment

### Production Build
```bash
npm run build
```

### Deployment-Optionen
- **Vercel**: `vercel --prod`
- **Netlify**: Drag & Drop `dist/` Ordner
- **Docker**: 
```dockerfile
FROM nginx:alpine
COPY dist /usr/share/nginx/html
```

### Umgebungsvariablen für Production
```env
VITE_API_URL=https://api.kostenai.com/api
```

## 📝 Testing (Zukünftig)

Empfohlene Tools:
- **Vitest** - Unit Tests
- **React Testing Library** - Komponenten-Tests
- **Cypress** - E2E Tests

## 🤝 Beitragen

1. Feature-Branch erstellen
2. Änderungen committen
3. Tests schreiben
4. Pull Request erstellen

## 📄 Lizenz

Dieses Projekt ist privat und nicht für die öffentliche Nutzung bestimmt.

## 👥 Autoren

KostenAI Development Team

## 🆘 Troubleshooting

### Backend-Verbindung fehlschlägt
- Überprüfen Sie, ob Backend läuft: `http://localhost:8080`
- Überprüfen Sie `.env` Datei
- Prüfen Sie CORS-Einstellungen im Backend

### Build-Fehler
```bash
# Cache leeren
rm -rf node_modules package-lock.json
npm install
```

### Token-Probleme
```javascript
// Token im Browser-DevTools prüfen
localStorage.getItem('token')

// Token manuell löschen
localStorage.removeItem('token')
```

## 📞 Support

Bei Fragen oder Problemen wenden Sie sich an das Entwicklungsteam.

