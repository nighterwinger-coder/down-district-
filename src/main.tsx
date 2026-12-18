import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import {initWorkshopStore} from './game/workshop';
import './index.css';

async function bootstrap() {
  await Promise.race([
    initWorkshopStore(),
    new Promise<void>((resolve) => window.setTimeout(resolve, 350)),
  ]);
  createRoot(document.getElementById('root')!).render(<App />);
}

void bootstrap();

