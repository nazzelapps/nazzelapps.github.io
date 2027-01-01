import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import {applyThemeToDocument, getInitialTheme} from './utils/theme';

// نلوّن الصفحة بالموسم المعروف قبل أول رسم، عشان مايحصلش وميض بين الثيمين
applyThemeToDocument(getInitialTheme());

createRoot(document.getElementById('root')!).render(<App />);
