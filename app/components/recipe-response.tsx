'use client';

import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface RecipeResponseProps {
  markdown: string;
  fallback: boolean;
  isLoading: boolean;
  submittedIngredients?: string[];
  onSelectSample?: (ingredients: string[]) => void;
  onRegenerate?: () => void;
}

type CodeRendererProps = {
  inline?: boolean;
} & React.HTMLAttributes<HTMLElement>;

const SAMPLE_COMBOS: { label: string; items: string[] }[] = [
  { label: 'Chicken, Rice & Spinach', items: ['Chicken', 'Rice', 'Spinach', 'Garlic'] },
  { label: 'Eggs, Tomatoes & Cheese', items: ['Eggs', 'Tomatoes', 'Cheese', 'Onion'] },
  { label: 'Pasta, Garlic & Lemon', items: ['Pasta', 'Garlic', 'Lemon', 'Olive oil'] },
];

function extractTitle(markdown: string): string | null {
  const match = markdown.match(/^#{1,2}\s+(.+)$/m);
  return match?.[1] ? match[1].replace(/[*_`]/g, '').trim() : null;
}

function stripLeadingH1(markdown: string): string {
  return markdown.replace(/^\s*#\s+.+\n+/, '');
}

function slugify(text: string): string {
  return (
    text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 60) || 'recipe'
  );
}

export default function RecipeResponse({
  markdown,
  fallback,
  isLoading,
  submittedIngredients = [],
  onSelectSample,
  onRegenerate,
}: RecipeResponseProps) {
  const [copied, setCopied] = useState(false);

  const recipeTitle = markdown ? extractTitle(markdown) : null;

  const copyToClipboard = async () => {
    await navigator.clipboard.writeText(markdown);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadAsMarkdown = () => {
    const element = document.createElement('a');
    const file = new Blob([markdown], { type: 'text/markdown' });
    element.href = URL.createObjectURL(file);
    element.download = `${slugify(recipeTitle || 'recipe')}.md`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
    URL.revokeObjectURL(element.href);
  };

  if (isLoading) {
    return (
      <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-gray-200/80 dark:border-zinc-800 shadow-sm p-6 sm:p-8">
        <div className="flex items-center gap-3 mb-6 pb-5 border-b border-gray-100 dark:border-zinc-800">
          <div className="w-10 h-10 rounded-xl bg-yellow-green-100 dark:bg-yellow-green-950/70 flex items-center justify-center text-xl animate-pulse">
            🍳
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-900 dark:text-white">
              Creating your recipe...
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Pairing your ingredients into clear, practical steps
            </p>
          </div>
        </div>

        {/* Structured Skeleton */}
        <div className="space-y-6 animate-pulse">
          <div className="h-7 bg-gray-200 dark:bg-zinc-800 rounded-lg w-2/3" />
          <div className="space-y-2.5">
            <div className="h-4 bg-gray-100 dark:bg-zinc-800/80 rounded w-1/4 mb-3" />
            <div className="h-3.5 bg-gray-100 dark:bg-zinc-800/60 rounded w-3/4" />
            <div className="h-3.5 bg-gray-100 dark:bg-zinc-800/60 rounded w-2/3" />
            <div className="h-3.5 bg-gray-100 dark:bg-zinc-800/60 rounded w-4/5" />
            <div className="h-3.5 bg-gray-100 dark:bg-zinc-800/60 rounded w-1/2" />
          </div>
          <div className="space-y-3 pt-2">
            <div className="h-4 bg-gray-100 dark:bg-zinc-800/80 rounded w-1/3 mb-3" />
            <div className="h-3.5 bg-gray-100 dark:bg-zinc-800/60 rounded w-full" />
            <div className="h-3.5 bg-gray-100 dark:bg-zinc-800/60 rounded w-11/12" />
            <div className="h-3.5 bg-gray-100 dark:bg-zinc-800/60 rounded w-5/6" />
          </div>
        </div>
      </div>
    );
  }

  if (!markdown) {
    return (
      <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-gray-200/80 dark:border-zinc-800 shadow-sm p-8 sm:p-12 flex flex-col items-center justify-center text-center min-h-[380px]">
        <div className="w-14 h-14 rounded-2xl bg-yellow-green-50 border border-yellow-green-200/70 dark:bg-yellow-green-950/60 dark:border-yellow-green-800/50 flex items-center justify-center mb-5 text-yellow-green-600 dark:text-yellow-green-400">
          <svg
            className="w-7 h-7"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.75}
              d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
            />
          </svg>
        </div>

        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
          Your recipe card is waiting
        </h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 max-w-md leading-relaxed">
          Add the ingredients you have on the left and click{' '}
          <span className="font-medium text-gray-700 dark:text-gray-200">
            Generate Recipe
          </span>{' '}
          to get a tailored dish with quantities and step-by-step instructions.
        </p>

        {onSelectSample && (
          <div className="mt-7 pt-6 border-t border-gray-100 dark:border-zinc-800/80 w-full max-w-md">
            <p className="text-xs font-medium uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-3">
              Or try a sample combination
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              {SAMPLE_COMBOS.map((combo) => (
                <button
                  key={combo.label}
                  type="button"
                  onClick={() => onSelectSample(combo.items)}
                  className="text-xs font-medium px-3.5 py-2 rounded-xl border border-gray-200 dark:border-zinc-800 bg-gray-50/70 hover:bg-yellow-green-50 hover:border-yellow-green-300 text-gray-700 hover:text-yellow-green-800 dark:bg-zinc-950/50 dark:text-gray-300 dark:hover:bg-yellow-green-950/50 dark:hover:border-yellow-green-700 dark:hover:text-yellow-green-300 transition-all"
                >
                  {combo.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <article className="bg-white dark:bg-zinc-900 rounded-2xl border border-gray-200/80 dark:border-zinc-800 shadow-sm overflow-hidden">
      {/* Subtle Top Accent Bar */}
      <div className="h-1.5 bg-gradient-to-r from-yellow-green-400 via-yellow-green-500 to-yellow-green-600" />

      <div className="p-6 sm:p-8">
        {/* Recipe Card Header */}
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 pb-5 mb-6 border-b border-gray-100 dark:border-zinc-800">
          <div className="min-w-0">
            <span className="inline-block text-xs font-semibold uppercase tracking-wider text-yellow-green-700 dark:text-yellow-green-400 mb-1.5">
              Suggested Recipe
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white leading-tight">
              {recipeTitle || 'Your Custom Recipe'}
            </h2>

            {submittedIngredients.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 mt-3">
                <span className="text-xs text-gray-400 dark:text-gray-500 mr-1">
                  Made with:
                </span>
                {submittedIngredients.map((item) => (
                  <span
                    key={item}
                    className="text-xs px-2.5 py-0.5 rounded-full bg-gray-100 text-gray-700 dark:bg-zinc-800 dark:text-gray-300"
                  >
                    {item}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Action Toolbar */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {onRegenerate && (
              <button
                type="button"
                onClick={onRegenerate}
                title="Generate a different recipe with these ingredients"
                className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-2 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 dark:bg-zinc-800 dark:border-zinc-700 dark:text-gray-200 dark:hover:bg-zinc-700 transition-colors"
              >
                ↻ Try another
              </button>
            )}
            <button
              type="button"
              onClick={copyToClipboard}
              title="Copy recipe to clipboard"
              className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-2 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 dark:bg-zinc-800 dark:border-zinc-700 dark:text-gray-200 dark:hover:bg-zinc-700 transition-colors"
            >
              {copied ? '✓ Copied' : 'Copy'}
            </button>
            <button
              type="button"
              onClick={downloadAsMarkdown}
              title="Download recipe as Markdown"
              className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-2 rounded-lg bg-yellow-green-600 hover:bg-yellow-green-700 text-white transition-colors dark:bg-yellow-green-600 dark:hover:bg-yellow-green-500"
            >
              Download .md
            </button>
          </div>
        </div>

        {/* Fallback Notice */}
        {fallback && (
          <div className="mb-6 p-3.5 bg-amber-50 border border-amber-200 rounded-xl dark:bg-amber-950/30 dark:border-amber-800/60">
            <p className="text-xs sm:text-sm text-amber-800 dark:text-amber-300">
              ⚠️ Showing a sample recipe because the AI service is temporarily unavailable. Try again in a moment.
            </p>
          </div>
        )}

        {/* Markdown Recipe Content */}
        <div
          className="prose dark:prose-invert prose-sm sm:prose-base max-w-none"
          aria-live="polite"
        >
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              h1: ({ ...props }) => (
                <h2
                  className="text-xl font-bold text-gray-900 dark:text-white mb-3 mt-6"
                  {...props}
                />
              ),
              h2: ({ ...props }) => (
                <h3
                  className="text-base uppercase tracking-wider font-bold text-yellow-green-700 dark:text-yellow-green-400 pb-2 mb-3.5 mt-7 first:mt-0 border-b border-gray-100 dark:border-zinc-800"
                  {...props}
                />
              ),
              h3: ({ ...props }) => (
                <h4
                  className="text-base font-semibold text-gray-800 dark:text-gray-200 mb-2 mt-5"
                  {...props}
                />
              ),
              ul: ({ ...props }) => (
                <ul
                  className="list-disc pl-5 mb-6 space-y-2 text-gray-700 dark:text-gray-300 marker:text-yellow-green-500"
                  {...props}
                />
              ),
              ol: ({ ...props }) => (
                <ol
                  className="list-decimal pl-5 mb-6 space-y-3.5 text-gray-700 dark:text-gray-300 marker:font-semibold marker:text-yellow-green-600 dark:marker:text-yellow-green-400"
                  {...props}
                />
              ),
              li: ({ ...props }) => (
                <li
                  className="text-gray-700 dark:text-gray-300 leading-relaxed pl-1"
                  {...props}
                />
              ),
              p: ({ ...props }) => (
                <p
                  className="mb-4 text-gray-600 dark:text-gray-300 leading-relaxed"
                  {...props}
                />
              ),
              code: ({ inline, ...props }: CodeRendererProps) =>
                inline ? (
                  <code
                    className="bg-gray-100 dark:bg-zinc-800 px-1.5 py-0.5 rounded text-sm"
                    {...props}
                  />
                ) : (
                  <pre className="my-4 overflow-auto" {...props}>
                    <code>{String(props.children)}</code>
                  </pre>
                ),
              pre: ({ ...props }) => (
                <pre
                  className="bg-gray-100 dark:bg-zinc-800 p-4 rounded-xl overflow-x-auto mb-4"
                  {...props}
                />
              ),
              blockquote: ({ ...props }) => (
                <blockquote
                  className="border-l-4 border-yellow-green-500 pl-4 py-1 italic text-gray-600 dark:text-gray-400 mb-4 bg-yellow-green-50/40 dark:bg-yellow-green-950/20 rounded-r-lg"
                  {...props}
                />
              ),
              a: ({ ...props }) => (
                <a
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-yellow-green-600 dark:text-yellow-green-400 hover:underline"
                  {...props}
                />
              ),
              table: ({ ...props }) => (
                <div className="overflow-x-auto mb-4">
                  <table
                    className="w-full border-collapse border border-gray-200 dark:border-zinc-700"
                    {...props}
                  />
                </div>
              ),
              th: ({ ...props }) => (
                <th
                  className="border border-gray-200 dark:border-zinc-700 bg-gray-50 dark:bg-zinc-800 p-2.5 text-left font-semibold"
                  {...props}
                />
              ),
              td: ({ ...props }) => (
                <td
                  className="border border-gray-200 dark:border-zinc-700 p-2.5"
                  {...props}
                />
              ),
            }}
          >
            {recipeTitle ? stripLeadingH1(markdown) : markdown}
          </ReactMarkdown>
        </div>
      </div>
    </article>
  );
}
