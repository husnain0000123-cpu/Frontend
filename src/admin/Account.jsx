import OrderAlerts from '../components/OrderAlerts';
import { DetailsForm, EmailForm, PasswordForm } from '../pages/account/Profile';
import { PageHeader } from './components/shared';

export default function Account() {
  return <><PageHeader title="My account" /><div className="max-w-3xl space-y-6"><OrderAlerts /><DetailsForm /><EmailForm /><PasswordForm /></div></>;
}
