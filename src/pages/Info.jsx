import { FileQuestion } from 'lucide-react';
import { useParams } from 'react-router-dom';
import Prose from '../components/Prose';
import { Button, EmptyState } from '../components/ui';
import { useSettings } from '../context/SettingsContext';
import usePageTitle from '../hooks/usePageTitle';
import { POLICY_LABELS } from '../utils/format';

export function Policy() {
  const { key } = useParams();
  const { policies } = useSettings();
  usePageTitle(POLICY_LABELS[key]);
  if (!POLICY_LABELS[key] || !policies?.[key]) return <NotFound />;
  return <article className="container-page max-w-3xl py-12"><h1 className="mb-8 text-3xl font-bold sm:text-4xl">{POLICY_LABELS[key]}</h1><Prose text={policies[key]} /></article>;
}

export function NotFound() {
  usePageTitle('Page not found');
  return <EmptyState page icon={FileQuestion} title="Page not found" text="The address may be wrong, or the page may have moved." className="py-32"><Button to="/">Go to the homepage</Button></EmptyState>;
}
