import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './style.css';

const tg = (window as any).Telegram?.WebApp;
try { tg?.ready(); tg?.expand(); tg?.setHeaderColor?.('#09090b'); tg?.setBackgroundColor?.('#09090b'); } catch {}

createRoot(document.getElementById('root')!).render(<React.StrictMode><App /></React.StrictMode>);
