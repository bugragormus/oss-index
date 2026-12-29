import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface Props {
  overviewLabel: string;
  yamlLabel: string;
  summaryLabel: string;
  summaryText: string;
  useCasesLabel: string;
  useCases: string[];
  featuresLabel: string;
  features: string[];
  longDescriptionLabel: string;
  longDescription: string;
  rawYaml: string;
}

export default function ToolDetailTabs({
  overviewLabel,
  yamlLabel,
  summaryLabel,
  summaryText,
  useCasesLabel,
  useCases,
  featuresLabel,
  features,
  longDescriptionLabel,
  longDescription,
  rawYaml,
}: Props) {
  const [tab, setTab] = useState<'overview' | 'yaml'>('overview');
  const [copied, setCopied] = useState(false);

  async function copyYaml() {
    try {
      await navigator.clipboard.writeText(rawYaml);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard unavailable
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between border-b border-[var(--border-hairline)]">
        <div className="flex gap-5">
          <button
            type="button"
            onClick={() => setTab('overview')}
            className={`border-b-2 pb-2.5 text-[13.5px] font-medium transition-colors ${
              tab === 'overview'
                ? 'border-[var(--accent)] text-[var(--text-primary)]'
                : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            {overviewLabel}
          </button>
          <button
            type="button"
            onClick={() => setTab('yaml')}
            className={`font-mono-tech border-b-2 pb-2.5 text-[12.5px] font-medium transition-colors ${
              tab === 'yaml'
                ? 'border-[var(--accent)] text-[var(--text-primary)]'
                : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            {yamlLabel}
          </button>
        </div>
        {tab === 'yaml' && (
          <button
            type="button"
            onClick={copyYaml}
            className="font-mono-tech mb-1.5 inline-flex items-center gap-1.5 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
          >
            {copied ? <Check className="h-3 w-3 text-[var(--accent)]" /> : <Copy className="h-3 w-3" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
        )}
      </div>

      {tab === 'overview' ? (
        <div className="mt-6 space-y-8">
          <section className="card-flat p-5 sm:p-6">
            <div className="eyebrow mb-2">{summaryLabel}</div>
            <p className="text-[15.5px] leading-relaxed text-[var(--text-primary)]">{summaryText}</p>
          </section>

          {useCases.length > 0 && (
            <section>
              <h2 className="eyebrow mb-3">{useCasesLabel}</h2>
              <ul className="space-y-2.5">
                {useCases.map((uc) => (
                  <li
                    key={uc}
                    className="flex items-start gap-2.5 text-[14.5px] leading-relaxed text-[var(--text-secondary)]"
                  >
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />
                    <span>{uc}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {features.length > 0 && (
            <section>
              <h2 className="eyebrow mb-3">{featuresLabel}</h2>
              <div className="flex flex-wrap gap-2">
                {features.map((f) => (
                  <span
                    key={f}
                    className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1.5 text-[13px] text-[var(--text-secondary)]"
                  >
                    {f}
                  </span>
                ))}
              </div>
            </section>
          )}

          {longDescription && (
            <section>
              <h2 className="eyebrow mb-3">{longDescriptionLabel}</h2>
              <p className="whitespace-pre-line text-[14.5px] leading-relaxed text-[var(--text-secondary)]">
                {longDescription}
              </p>
            </section>
          )}
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-lg border border-[var(--border-hairline)] bg-[#141416] p-4 sm:p-5">
          <pre className="font-mono-tech text-[12px] leading-relaxed text-[#E7E5E0]">
            <code>{rawYaml}</code>
          </pre>
        </div>
      )}
    </div>
  );
}
