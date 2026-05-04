import { generateStoryFragment as generateFragmentAI } from './ai';
import {
  createStoryFragment,
  getFragmentsByAnswerId,
  getFragmentByTheme,
  KeyElements,
} from '../models/storyFragment';
import { getAnswerById } from '../models/answer';

export interface GenerateFragmentResult {
  id: number;
  themeId: string;
  phase: string;
  content: string;
}

const THEME_PHASE_MAP: Record<string, string> = {
  t1: 'opening',
  t2: 'opening',
  t3: 'opening',
  t4: 'opening',
  t5: 'opening',
  t6: 'journey',
  t7: 'journey',
  t8: 'journey',
  t9: 'journey',
  t10: 'journey',
  t11: 'journey',
  t12: 'journey',
  t13: 'present',
  t14: 'present',
  t15: 'present',
  t16: 'present',
  t17: 'blessing',
  t18: 'blessing',
};

const RELATED_THEMES: Record<string, string[]> = {
  t1: [],
  t2: ['t1'],
  t3: ['t1', 't2'],
  t4: ['t2', 't3'],
  t5: ['t1', 't2', 't3', 't4'],
  t6: ['t4', 't5'],
  t7: ['t5', 't6'],
  t8: ['t6', 't7'],
  t9: ['t5', 't8'],
  t10: ['t6', 't7', 't9'],
  t11: ['t6', 't10'],
  t12: ['t7', 't10', 't11'],
  t13: ['t4', 't10', 't12'],
  t14: ['t11', 't13'],
  t15: ['t10', 't12', 't13', 't14'],
  t16: ['t13', 't14', 't15'],
  t17: ['t14', 't15', 't16'],
  t18: ['t15', 't16', 't17'],
};

export async function generateStoryFragmentForTheme(
  answerId: number,
  themeId: string
): Promise<GenerateFragmentResult> {
  const existing = await getFragmentByTheme(answerId, themeId);
  if (existing) {
    return {
      id: existing.id,
      themeId: existing.theme_id,
      phase: existing.phase,
      content: existing.content,
    };
  }

  const answer = await getAnswerById(answerId);
  if (!answer) {
    const err = new Error('Answer not found');
    (err as any).code = 404;
    throw err;
  }

  const allAnswers = answer.answers as Record<string, any>;
  const currentAnswer = allAnswers[themeId];

  if (!currentAnswer) {
    const err = new Error(`No answer found for theme ${themeId}`);
    (err as any).code = 400;
    throw err;
  }

  const previousFragments = await getFragmentsByAnswerId(answerId);
  const previousFragmentTexts = previousFragments.map(fragment => fragment.content);

  const relatedThemes = RELATED_THEMES[themeId] || [];
  const relatedAnswers: Record<string, any> = {};
  for (const relatedThemeId of relatedThemes) {
    if (allAnswers[relatedThemeId]) {
      relatedAnswers[relatedThemeId] = allAnswers[relatedThemeId];
    }
  }

  const content = await generateFragmentAI(
    themeId,
    currentAnswer,
    previousFragmentTexts,
    relatedAnswers
  );

  const keyElements = extractKeyElements(currentAnswer, themeId);
  const phase = THEME_PHASE_MAP[themeId] || 'opening';
  const fragment = await createStoryFragment(
    answerId,
    themeId,
    phase,
    content.trim(),
    keyElements
  );

  return {
    id: fragment.id,
    themeId: fragment.theme_id,
    phase: fragment.phase,
    content: fragment.content,
  };
}

function extractKeyElements(answer: Record<string, any>, themeId: string): KeyElements {
  const elements: KeyElements = {};
  const selectedValues = collectSelectedValues(answer);
  const textSnippets = collectTextSnippets(answer);

  if (selectedValues.length > 0) {
    elements.values = selectedValues.slice(0, 8);
  }

  if (['t2', 't3', 't4', 't10'].includes(themeId) && textSnippets.length > 0) {
    elements.places = textSnippets.slice(0, 4);
  }

  if (['t5', 't9', 't13', 't14', 't16', 't17'].includes(themeId) && textSnippets.length > 0) {
    elements.people = textSnippets.slice(0, 4);
  }

  if (['t6', 't7', 't8', 't10', 't11', 't12', 't15', 't18'].includes(themeId) && textSnippets.length > 0) {
    elements.events = textSnippets.slice(0, 4);
  }

  if (['t8', 't15', 't16', 't17', 't18'].includes(themeId) && textSnippets.length > 0) {
    elements.emotions = textSnippets.slice(0, 3);
  }

  return elements;
}

function collectSelectedValues(answer: Record<string, any>): string[] {
  const results: string[] = [];

  function visit(node: any): void {
    if (!node || typeof node !== 'object') {
      return;
    }

    const selected = Array.isArray(node.selectedValues)
      ? node.selectedValues
      : Array.isArray(node.selectedOptions)
        ? node.selectedOptions
        : [];

    for (const value of selected) {
      if (typeof value === 'string' && value.trim()) {
        results.push(value.trim());
      }
    }

    if (node.customValueMap && typeof node.customValueMap === 'object') {
      for (const value of Object.values(node.customValueMap)) {
        if (typeof value === 'string' && value.trim()) {
          results.push(value.trim());
        }
      }
    }

    const nested = node.nestedAnswers || node.children;
    if (!nested || typeof nested !== 'object') {
      return;
    }

    for (const child of Object.values(nested)) {
      if (Array.isArray(child)) {
        child.forEach(visit);
      } else {
        visit(child);
      }
    }
  }

  visit(answer);
  return uniqueCompact(results);
}

function collectTextSnippets(answer: Record<string, any>): string[] {
  const results: string[] = [];

  function visit(node: any): void {
    if (!node || typeof node !== 'object') {
      return;
    }

    for (const key of ['customValue', 'textDetail']) {
      const value = node[key];
      if (typeof value === 'string' && value.trim()) {
        results.push(value.trim());
      }
    }

    const nested = node.nestedAnswers || node.children;
    if (!nested || typeof nested !== 'object') {
      return;
    }

    for (const child of Object.values(nested)) {
      if (Array.isArray(child)) {
        child.forEach(visit);
      } else {
        visit(child);
      }
    }
  }

  visit(answer);
  return uniqueCompact(results).map(text => text.slice(0, 80));
}

function uniqueCompact(values: string[]): string[] {
  return [...new Set(values.map(value => value.trim()).filter(Boolean))];
}
