import { createRoot } from 'react-dom/client';
import dayjs from 'dayjs';
import 'dayjs/locale/sr';
import { App } from '@/app/App';

dayjs.locale('sr');
createRoot(document.getElementById('root')!).render(<App />);
