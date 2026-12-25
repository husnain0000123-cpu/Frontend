import { paragraphs } from '../utils/format';

export default function Prose({ text }) {
  return paragraphs(text).map((p, i) => <p key={i} className="mt-4 whitespace-pre-line leading-relaxed text-slate-600 first:mt-0">{p}</p>);
}
