'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useHistory, RecipeHistoryItem } from '../context/HistoryContext';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

function extractRecipeTitle(item: RecipeHistoryItem): string {
  const headingMatch = item.markdown.match(/^#{1,2}\s+(.+)$/m);
  if (headingMatch?.[1]) {
    return headingMatch[1].replace(/[*_`]/g, '').trim();
  }
  const preview = item.ingredients.slice(0, 3).join(', ');
  return preview ? `Recipe with ${preview}` : 'Saved Recipe';
}

function stripLeadingTitle(markdown: string): string {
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

function formatTimestamp(timestamp: number): string {
  const date = new Date(timestamp);
  return `${date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })} · ${date.toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  })}`;
}

export default function HistoryClient() {
  const { history, deleteRecipe, clearHistory } = useHistory();
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const toggleExpanded = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCopy = async (item: RecipeHistoryItem) => {
    await navigator.clipboard.writeText(item.markdown);
    setCopiedId(item.id);
    setTimeout(() => {
      setCopiedId((current) => (current === item.id ? null : current));
    }, 2000);
  };

  const handleDownload = (item: RecipeHistoryItem, title: string) => {
    const element = document.createElement('a');
    const file = new Blob([item.markdown], { type: 'text/markdown' });
    element.href = URL.createObjectURL(file);
    element.download = `${slugify(title)}.md`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
    URL.revokeObjectURL(element.href);
  };

  if (history.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">
          Recipe History
        </h1>
        <div className="bg-white p-10 rounded-xl shadow-sm border border-gray-200 dark:bg-zinc-900 dark:border-zinc-800 text-center">
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            No recipes in your history yet. Generate a recipe and it will be saved here automatically.
          </p>
          <Link
            href="/"
            className="inline-flex items-center px-5 py-2.5 bg-yellow-green-500 hover:bg-yellow-green-600 text-white font-semibold rounded-lg transition-colors dark:bg-yellow-green-600 dark:hover:bg-yellow-green-700"
          >
            Create a Recipe
          </Link>
        </div>
      </div>
    );
  }

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredHistory = normalizedQuery
    ? history.filter((item) => {
        const title = extractRecipeTitle(item).toLowerCase();
        const ingredientsMatch = item.ingredients.some((ing) =>
          ing.toLowerCase().includes(normalizedQuery)
        );
        return title.includes(normalizedQuery) || ingredientsMatch;
      })
    : history;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Recipe History
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            {history.length} saved {history.length === 1 ? 'recipe' : 'recipes'} · Tap any recipe to expand
          </p>
        </div>

        <button
          onClick={() => {
            if (confirm('Are you sure you want to clear all recipe history?')) {
              clearHistory();
              setExpandedIds({});
            }
          }}
          className="self-start sm:self-auto px-4 py-2 text-sm font-medium text-red-600 border border-red-200 hover:bg-red-50 rounded-lg transition-colors dark:text-red-400 dark:border-red-900/50 dark:hover:bg-red-900/20"
        >
          Clear All
        </button>
      </div>

      {/* Search Filter (shown when 2+ recipes exist) */}
      {history.length > 1 && (
        <div className="mb-5">
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter by recipe name or ingredient..."
            aria-label="Filter recipe history"
            className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-xl bg-white text-gray-900 placeholder-gray-400 dark:bg-zinc-900 dark:border-zinc-800 dark:text-gray-100 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-yellow-green-500"
          />
        </div>
      )}

      {/* Expandable Recipe List */}
      {filteredHistory.length === 0 ? (
        <div className="bg-white p-8 rounded-xl border border-gray-200 dark:bg-zinc-900 dark:border-zinc-800 text-center">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            No saved recipes match &ldquo;{searchQuery}&rdquo;.
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-gray-200 dark:divide-zinc-800 bg-white dark:bg-zinc-900 rounded-xl shadow-sm border border-gray-200 dark:border-zinc-800 overflow-hidden">
          {filteredHistory.map((item) => {
            const title = extractRecipeTitle(item);
            const isExpanded = Boolean(expandedIds[item.id]);
            const visibleIngredients = item.ingredients.slice(0, 5);
            const extraCount = item.ingredients.length - visibleIngredients.length;

            return (
              <li key={item.id} className="transition-colors">
                {/* Tappable Summary Row */}
                <button
                  type="button"
                  onClick={() => toggleExpanded(item.id)}
                  aria-expanded={isExpanded}
                  className="w-full text-left px-5 py-4 sm:px-6 sm:py-5 hover:bg-gray-50 dark:hover:bg-zinc-800/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-yellow-green-500 transition-colors flex items-center justify-between gap-4"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 mb-2">
                      <h2 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white truncate">
                        {title}
                      </h2>
                      <span className="text-xs text-gray-500 dark:text-gray-400 shrink-0">
                        {formatTimestamp(item.timestamp)}
                      </span>
                    </div>

                    {/* Ingredient Chips */}
                    <div className="flex flex-wrap items-center gap-1.5">
                      {visibleIngredients.map((ingredient, idx) => (
                        <span
                          key={`${item.id}-ing-${idx}`}
                          className="inline-block text-xs px-2.5 py-0.5 rounded-full bg-yellow-green-50 text-yellow-green-800 border border-yellow-green-200 dark:bg-yellow-green-950/50 dark:text-yellow-green-300 dark:border-yellow-green-800/60"
                        >
                          {ingredient}
                        </span>
                      ))}
                      {extraCount > 0 && (
                        <span className="text-xs text-gray-500 dark:text-gray-400 pl-1">
                          +{extraCount} more
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Chevron Indicator */}
                  <span
                    aria-hidden="true"
                    className={`shrink-0 p-1.5 rounded-full text-gray-400 dark:text-gray-500 transition-transform duration-200 ${
                      isExpanded
                        ? 'rotate-180 text-yellow-green-600 dark:text-yellow-green-400 bg-yellow-green-50 dark:bg-yellow-green-950/50'
                        : ''
                    }`}
                  >
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 9l-7 7-7-7"
                      />
                    </svg>
                  </span>
                </button>

                {/* Expanded Recipe Details */}
                {isExpanded && (
                  <div className="px-5 pb-6 pt-2 sm:px-6 bg-gray-50/50 dark:bg-zinc-950/40 border-t border-gray-100 dark:border-zinc-800/80">
                    {/* Action Toolbar */}
                    <div className="flex flex-wrap items-center justify-between gap-2 py-3 mb-4 border-b border-gray-200 dark:border-zinc-800">
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Ingredients used: {item.ingredients.join(', ')}
                      </p>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleCopy(item)}
                          className="text-xs font-medium px-3 py-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-100 text-gray-700 dark:bg-zinc-800 dark:border-zinc-700 dark:text-gray-200 dark:hover:bg-zinc-700 transition-colors"
                        >
                          {copiedId === item.id ? '✓ Copied' : 'Copy'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDownload(item, title)}
                          className="text-xs font-medium px-3 py-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-100 text-gray-700 dark:bg-zinc-800 dark:border-zinc-700 dark:text-gray-200 dark:hover:bg-zinc-700 transition-colors"
                        >
                          Download .md
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (confirm('Delete this recipe from history?')) {
                              deleteRecipe(item.id);
                            }
                          }}
                          className="text-xs font-medium px-3 py-1.5 rounded-lg text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20 transition-colors"
                        >
                          Delete
                        </button>
                      </div>
                    </div>

                    {/* Rendered Markdown Body */}
                    <div className="prose dark:prose-invert prose-sm sm:prose-base max-w-none">
                      <ReactMarkdown
                        remarkPlugins={[remarkGfm]}
                        components={{
                          h1: ({ ...props }) => (
                            <h3
                              className="text-xl font-bold text-yellow-green-600 dark:text-yellow-green-400 mb-3 mt-4"
                              {...props}
                            />
                          ),
                          h2: ({ ...props }) => (
                            <h3
                              className="text-lg font-bold text-yellow-green-600 dark:text-yellow-green-400 mb-2.5 mt-5"
                              {...props}
                            />
                          ),
                          h3: ({ ...props }) => (
                            <h4
                              className="text-base font-semibold text-gray-800 dark:text-gray-200 mb-2 mt-4"
                              {...props}
                            />
                          ),
                          ul: ({ ...props }) => (
                            <ul
                              className="list-disc list-inside mb-4 space-y-1.5 text-gray-700 dark:text-gray-300"
                              {...props}
                            />
                          ),
                          ol: ({ ...props }) => (
                            <ol
                              className="list-decimal list-inside mb-4 space-y-2 text-gray-700 dark:text-gray-300"
                              {...props}
                            />
                          ),
                          li: ({ ...props }) => (
                            <li className="text-gray-700 dark:text-gray-300" {...props} />
                          ),
                          p: ({ ...props }) => (
                            <p
                              className="mb-3 text-gray-700 dark:text-gray-300 leading-relaxed"
                              {...props}
                            />
                          ),
                          code: ({
                            inline,
                            ...props
                          }: { inline?: boolean } & React.HTMLAttributes<HTMLElement>) =>
                            inline ? (
                              <code
                                className="bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 rounded text-sm text-gray-900 dark:text-gray-100 font-mono"
                                {...props}
                              />
                            ) : (
                              <code
                                className="block bg-gray-100 dark:bg-gray-800 p-4 rounded-lg overflow-x-auto text-sm text-gray-900 dark:text-gray-100 font-mono mb-4"
                                {...props}
                              />
                            ),
                          pre: ({ ...props }) => (
                            <pre
                              className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg overflow-x-auto mb-4"
                              {...props}
                            />
                          ),
                          blockquote: ({ ...props }) => (
                            <blockquote
                              className="border-l-4 border-yellow-green-500 pl-4 italic text-gray-600 dark:text-gray-400 mb-4"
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
                        }}
                      >
                        {stripLeadingTitle(item.markdown)}
                      </ReactMarkdown>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
