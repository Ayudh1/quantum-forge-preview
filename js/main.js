import { store } from './state/store.js';
import { mountHomeView } from './ui/homeView.js';
import { mountForgeView } from './ui/forgeView.js';
import { mountReportView } from './ui/reportView.js';
import { mountQuantumRealmView } from './ui/quantumRealmView.js';

const appShell = document.getElementById('app-shell');
let currentRouteKey = null;
let unmount = null;

function render(state) {
  const routeKey = state.screen === 'realm' ? `realm:${state.activeRealmId}` : state.screen;
  if (!appShell || routeKey === currentRouteKey) return;
  if (unmount) {
    unmount();
    unmount = null;
  }
  currentRouteKey = routeKey;

  if (state.screen === 'home') unmount = mountHomeView(appShell);
  else if (state.screen === 'play') unmount = mountForgeView(appShell);
  else if (state.screen === 'report') unmount = mountReportView(appShell);
  else if (state.screen === 'realm') unmount = mountQuantumRealmView(appShell);
  else unmount = mountHomeView(appShell);
}

store.subscribe((s) => render(s));
render(store.getState());
