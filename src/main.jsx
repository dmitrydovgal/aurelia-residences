import React from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/cormorant-garamond/300.css';
import '@fontsource/cormorant-garamond/400.css';
import '@fontsource/cormorant-garamond/400-italic.css';
import '@fontsource/manrope/400.css';
import '@fontsource/manrope/500.css';
import './styles/tokens.css';
import './styles/base.css';
import './styles/header.css';
import './styles/film.css';
import './styles/selector.css';
import './styles/explorer.css';
import './styles/preloader.css';
import './styles/plaque.css';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
