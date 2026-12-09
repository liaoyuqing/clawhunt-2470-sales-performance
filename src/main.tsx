import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import 'tdesign-react/es/style/index.css';
import './styles.css';
import { PerformancePage } from './sales/performance/PerformancePage';

const rootElement = document.getElementById('root');

if (rootElement) {
  ReactDOM.createRoot(rootElement).render(
    <React.StrictMode>
      <BrowserRouter>
        <Routes>
          <Route path="/sales/performance" element={<PerformancePage />} />
          <Route path="*" element={<Navigate to="/sales/performance" replace />} />
        </Routes>
      </BrowserRouter>
    </React.StrictMode>,
  );
}
