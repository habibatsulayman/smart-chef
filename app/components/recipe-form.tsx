'use client';

import { useState, useRef } from 'react';

interface RecipeFormProps {
  ingredients: string[];
  onChangeIngredients: (ingredients: string[]) => void;
  onSubmit: (ingredients: string[]) => void;
  isLoading: boolean;
}

const QUICK_STAPLES = [
  'Chicken',
  'Eggs',
  'Rice',
  'Pasta',
  'Garlic',
  'Onion',
  'Tomatoes',
  'Spinach',
  'Cheese',
  'Potatoes',
  'Lemon',
  'Olive oil',
];

function parseItems(raw: string): string[] {
  return raw
    .split(/[,\n]+/)
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
}

export default function RecipeForm({
  ingredients,
  onChangeIngredients,
  onSubmit,
  isLoading,
}: RecipeFormProps) {
  const [inputValue, setInputValue] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const addItems = (itemsToAdd: string[]) => {
    if (itemsToAdd.length === 0) return;
    const existingLower = new Set(ingredients.map((i) => i.toLowerCase()));
    const merged = [...ingredients];
    for (const item of itemsToAdd) {
      if (!existingLower.has(item.toLowerCase())) {
        existingLower.add(item.toLowerCase());
        merged.push(item);
      }
    }
    onChangeIngredients(merged);
    setValidationError(null);
  };

  const commitInput = (): string[] => {
    const parsed = parseItems(inputValue);
    if (parsed.length === 0) return ingredients;

    const existingLower = new Set(ingredients.map((i) => i.toLowerCase()));
    const merged = [...ingredients];
    for (const item of parsed) {
      if (!existingLower.has(item.toLowerCase())) {
        existingLower.add(item.toLowerCase());
        merged.push(item);
      }
    }
    onChangeIngredients(merged);
    setInputValue('');
    setValidationError(null);
    return merged;
  };

  const removeIngredient = (target: string) => {
    onChangeIngredients(ingredients.filter((item) => item !== target));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === ',' || (e.key === 'Enter' && inputValue.trim().length > 0)) {
      e.preventDefault();
      commitInput();
      return;
    }

    // Pressing Enter on an empty input submits the recipe when chips already exist
    if (e.key === 'Enter' && inputValue.trim().length === 0 && ingredients.length > 0) {
      e.preventDefault();
      handleSubmit();
      return;
    }

    // Pressing Backspace on an empty input removes the last chip
    if (e.key === 'Backspace' && inputValue.length === 0 && ingredients.length > 0) {
      removeIngredient(ingredients[ingredients.length - 1]);
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData('text');
    if (pasted.includes(',') || pasted.includes('\n')) {
      e.preventDefault();
      addItems(parseItems(pasted));
    }
  };

  const handleSubmit = () => {
    const finalList = commitInput();
    if (finalList.length === 0) {
      setValidationError('Add at least one ingredient to get a recipe.');
      inputRef.current?.focus();
      return;
    }
    setValidationError(null);
    onSubmit(finalList);
  };

  const selectedLower = new Set(ingredients.map((i) => i.toLowerCase()));

  return (
    <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-gray-200/80 dark:border-zinc-800 shadow-sm p-6 sm:p-7 lg:sticky lg:top-24">
      {/* Card Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Your Ingredients
          </h2>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
            Type or tap staples below to build your list
          </p>
        </div>
        {ingredients.length > 0 && (
          <button
            type="button"
            onClick={() => {
              onChangeIngredients([]);
              setInputValue('');
              inputRef.current?.focus();
            }}
            disabled={isLoading}
            className="text-xs font-medium text-gray-500 hover:text-red-600 dark:text-gray-400 dark:hover:text-red-400 transition-colors disabled:opacity-50"
          >
            Clear ({ingredients.length})
          </button>
        )}
      </div>

      {/* Interactive Chip Input Box */}
      <div
        onClick={() => inputRef.current?.focus()}
        className={`min-h-[112px] p-3 rounded-xl border bg-gray-50/70 dark:bg-zinc-950/60 transition-all cursor-text flex flex-wrap content-start gap-2 ${
          validationError
            ? 'border-red-300 focus-within:ring-2 focus-within:ring-red-400 dark:border-red-800'
            : 'border-gray-200 dark:border-zinc-800 focus-within:border-yellow-green-500 focus-within:ring-2 focus-within:ring-yellow-green-500/20 focus-within:bg-white dark:focus-within:bg-zinc-900'
        }`}
      >
        {ingredients.map((item) => (
          <span
            key={item}
            className="inline-flex items-center gap-1.5 pl-3 pr-2 py-1 rounded-full text-sm font-medium bg-yellow-green-100 text-yellow-green-900 border border-yellow-green-200 dark:bg-yellow-green-950/70 dark:text-yellow-green-200 dark:border-yellow-green-800/70"
          >
            {item}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                removeIngredient(item);
              }}
              disabled={isLoading}
              aria-label={`Remove ${item}`}
              className="w-4 h-4 rounded-full inline-flex items-center justify-center text-yellow-green-700 hover:bg-yellow-green-200 hover:text-yellow-green-950 dark:text-yellow-green-300 dark:hover:bg-yellow-green-900 transition-colors"
            >
              ×
            </button>
          </span>
        ))}

        <div className="flex-1 min-w-[160px] flex items-center">
          <input
            ref={inputRef}
            id="ingredients-input"
            type="text"
            value={inputValue}
            onChange={(e) => {
              setInputValue(e.target.value);
              if (validationError) setValidationError(null);
            }}
            onKeyDown={handleKeyDown}
            onPaste={handlePaste}
            placeholder={
              ingredients.length === 0
                ? 'e.g. chicken, garlic, spinach...'
                : 'Add another...'
            }
            disabled={isLoading}
            className="w-full py-1 px-1 bg-transparent text-sm text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none"
          />
          {inputValue.trim().length > 0 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                commitInput();
                inputRef.current?.focus();
              }}
              className="shrink-0 text-xs font-semibold px-2.5 py-1 rounded-md bg-yellow-green-500 hover:bg-yellow-green-600 text-white transition-colors"
            >
              + Add
            </button>
          )}
        </div>
      </div>

      {/* Validation or Keyboard Hint */}
      {validationError ? (
        <p className="text-xs text-red-600 dark:text-red-400 mt-2">
          {validationError}
        </p>
      ) : (
        <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">
          Press <kbd className="px-1.5 py-0.5 rounded bg-gray-100 dark:bg-zinc-800 text-gray-600 dark:text-gray-300 font-mono text-[11px]">Enter</kbd> or <kbd className="px-1.5 py-0.5 rounded bg-gray-100 dark:bg-zinc-800 text-gray-600 dark:text-gray-300 font-mono text-[11px]">,</kbd> to add each item
        </p>
      )}

      {/* Quick-Add Staples */}
      <div className="mt-5 pt-5 border-t border-gray-100 dark:border-zinc-800/80">
        <p className="text-xs font-medium uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-2.5">
          Quick add staples
        </p>
        <div className="flex flex-wrap gap-1.5">
          {QUICK_STAPLES.map((staple) => {
            const isSelected = selectedLower.has(staple.toLowerCase());
            return (
              <button
                key={staple}
                type="button"
                disabled={isLoading}
                onClick={() => {
                  if (isSelected) {
                    const match = ingredients.find(
                      (i) => i.toLowerCase() === staple.toLowerCase()
                    );
                    if (match) removeIngredient(match);
                  } else {
                    addItems([staple]);
                  }
                }}
                className={`text-xs px-2.5 py-1.5 rounded-full border transition-all disabled:opacity-50 ${
                  isSelected
                    ? 'bg-yellow-green-500 border-yellow-green-500 text-white font-medium shadow-xs'
                    : 'bg-white dark:bg-zinc-900 border-gray-200 dark:border-zinc-800 text-gray-600 dark:text-gray-300 hover:border-yellow-green-400 hover:text-yellow-green-700 dark:hover:border-yellow-green-600 dark:hover:text-yellow-green-300'
                }`}
              >
                {isSelected ? `✓ ${staple}` : `+ ${staple}`}
              </button>
            );
          })}
        </div>
      </div>

      {/* Primary Action Button */}
      <button
        type="button"
        onClick={handleSubmit}
        disabled={isLoading}
        className="mt-6 w-full inline-flex items-center justify-center gap-2 bg-yellow-green-600 hover:bg-yellow-green-700 active:scale-[0.99] disabled:bg-yellow-green-400 text-white font-semibold py-3 px-5 rounded-xl shadow-xs transition-all dark:bg-yellow-green-600 dark:hover:bg-yellow-green-500 disabled:cursor-not-allowed"
      >
        {isLoading ? (
          <>
            <svg
              className="animate-spin h-4 w-4 text-white"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
              />
            </svg>
            Crafting your recipe...
          </>
        ) : (
          <>
            <span>Generate Recipe</span>
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M13 7l5 5m0 0l-5 5m5-5H6"
              />
            </svg>
          </>
        )}
      </button>
    </div>
  );
}
