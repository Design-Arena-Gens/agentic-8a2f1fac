'use client';

interface NotesPanelProps {
  notes: string;
  onChange: (value: string) => void;
}

const prompts = [
  "What did I do well today?",
  "Where did I break rules or lose discipline?",
  "Market conditions summary (volatility, trend, catalysts).",
  "Process improvements for next session.",
];

export const NotesPanel = ({ notes, onChange }: NotesPanelProps) => {
  return (
    <section className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
      <header>
        <h2 className="text-base font-semibold text-zinc-900">Daily Reflection</h2>
        <p className="text-sm text-zinc-500">Consolidate takeaways to feed your playbook.</p>
      </header>
      <textarea
        value={notes}
        onChange={(event) => onChange(event.target.value)}
        rows={8}
        className="w-full rounded-xl border border-zinc-200 px-4 py-3 text-sm leading-relaxed focus:border-zinc-900 focus:outline-none"
        placeholder="Write your debrief..."
      />
      <div>
        <p className="text-xs font-semibold uppercase text-zinc-400">Suggested prompts</p>
        <ul className="mt-2 space-y-2 text-sm text-zinc-600">
          {prompts.map((prompt) => (
            <li key={prompt} className="flex items-start gap-2">
              <span className="mt-1 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-zinc-400" />
              <span>{prompt}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default NotesPanel;
