import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import 'tdesign-react/es/style/index.css';
import './styles.css';
import { PerformancePage } from './sales/performance/PerformancePage';
import { assertRuntimeConfig } from './sales/performance/session';

// 生产构建若仍指向 mock 演示源，直接拒绝启动并把原因显示在页面上。
try {
  assertRuntimeConfig();
} catch (error) {
  document.body.textContent = (error as Error).message;
  throw error;
}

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
