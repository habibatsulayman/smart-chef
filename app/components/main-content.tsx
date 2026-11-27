'use client';

import { useState, useRef } from 'react';
import { useHistory } from '../context/HistoryContext';
import RecipeForm from './recipe-form';
import RecipeResponse from './recipe-response';

export default function MainContent() {
  const { addRecipe, activeRecipe, setActiveRecipe } = useHistory();
  const [ingredients, setIngredients] = useState<string[]>(
    () => activeRecipe?.ingredients ?? []
  );
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const responseRef = useRef<HTMLDivElement>(null);

  const submittedIngredients = activeRecipe?.ingredients ?? [];

  const handleSubmit = async (listToSubmit: string[]) => {
    setIsLoading(true);
    setError(null);
    setActiveRecipe(null);

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ ingredients: listToSubmit }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to generate recipe');
      }

      const data = await response.json();
      setActiveRecipe({
        markdown: data.markdown,
        ingredients: listToSubmit,
        fallback: data.fallback || false,
      });

      if (!data.fallback) {
        addRecipe({
          ingredients: listToSubmit,
          markdown: data.markdown,
        });
      }

      setTimeout(() => {
        responseRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 100);
    } catch (err) {
      const errorMsg =
        err instanceof Error ? err.message : 'An unexpected error occurred';
      setError(errorMsg);
      console.error('Error generating recipe:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectSample = (sampleItems: string[]) => {
    setIngredients(sampleItems);
    handleSubmit(sampleItems);
  };

  return (
    <main className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Hero Section */}
      <header className="max-w-2xl mb-8 sm:mb-10">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-yellow-green-100 text-yellow-green-800 border border-yellow-green-200/80 dark:bg-yellow-green-950/70 dark:text-yellow-green-300 dark:border-yellow-green-800/60 mb-3">
          ✨ Smart Kitchen Assistant
        </span>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-gray-900 dark:text-white">
          What&rsquo;s in your kitchen today?
        </h1>
        <p className="mt-2.5 text-base text-gray-600 dark:text-gray-400 leading-relaxed">
          Add the ingredients you already have on hand and get a practical, step-by-step recipe in seconds.
        </p>
      </header>

      {/* Error Banner */}
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl dark:bg-red-950/30 dark:border-red-800/60">
          <p className="text-sm text-red-800 dark:text-red-300">
            ❌ {error}
          </p>
        </div>
      )}

      {/* Two-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Left Column: Ingredient Builder (5/12) */}
        <div className="lg:col-span-5">
          <RecipeForm
            ingredients={ingredients}
            onChangeIngredients={setIngredients}
            onSubmit={handleSubmit}
            isLoading={isLoading}
          />
        </div>

        {/* Right Column: Recipe Card (7/12) */}
        <div className="lg:col-span-7" ref={responseRef}>
          <RecipeResponse
            markdown={activeRecipe?.markdown || ''}
            fallback={activeRecipe?.fallback || false}
            isLoading={isLoading}
            submittedIngredients={submittedIngredients}
            onSelectSample={handleSelectSample}
            onRegenerate={
              submittedIngredients.length > 0
                ? () => handleSubmit(submittedIngredients)
                : undefined
            }
          />
        </div>
      </div>
    </main>
  );
}
