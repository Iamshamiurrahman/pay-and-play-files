import { CMSProvider } from './store';
import { Feedback } from './Feedback';
import { ScenePage } from './ScenePage';
import { screens } from './config';
import './components/components.css';
import './cms.css';

export function AdminAccess({ number }: { number: number }) {
  const screen = screens.find(item => item.number === number);
  if (!screen) return null;
  return <CMSProvider remote={false}><ScenePage screen={screen} /><Feedback /></CMSProvider>;
}