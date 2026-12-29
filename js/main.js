import { store } from './state/store.js';
import { mountHomeView } from './ui/homeView.js';
import { mountForgeView } from './ui/forgeView.js';
import { mountReportView } from './ui/reportView.js';

const appShell = document.getElementById('app-shell');
let currentScreen = null;
let unmount = null;

function render(screen) {
  if (!appShell || screen === currentScreen) return;
  if (unmount) {
    unmount();
    unmount = null;
  }
  currentScreen = screen;

  if (screen === 'home') unmount = mountHomeView(appShell);
  else if (screen === 'play') unmount = mountForgeView(appShell);
  else if (screen === 'report') unmount = mountReportView(appShell);
  else unmount = mountHomeView(appShell);
}

store.subscribe((s) => render(s.screen));
render(store.getState().screen);
