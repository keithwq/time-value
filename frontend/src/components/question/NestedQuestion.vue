<template>
  <div class="nested-question">
    <div class="question-header">
      <h3 class="question-content">{{ question.content }}</h3>
    </div>

    <p v-if="question.hint" class="question-hint">{{ question.hint }}</p>

    <div v-if="question.type === 'single'" class="answer-options">
      <label
        v-for="option in question.options"
        :key="option.id"
        class="option-item"
        :class="{ selected: isOptionSelected(option.value) }"
      >
        <input
          type="radio"
          :name="question.id"
          :value="option.value"
          :checked="isOptionSelected(option.value)"
          @change="handleSingleChange(option)"
        />
        <span class="option-label">{{ option.label }}</span>
      </label>
    </div>

    <div v-if="question.type === 'multi'" class="answer-options">
      <label
        v-for="option in question.options"
        :key="option.id"
        class="option-item"
        :class="{ selected: isOptionSelected(option.value) }"
      >
        <input
          type="checkbox"
          :value="option.value"
          :checked="isOptionSelected(option.value)"
          @change="handleMultiChange(option, $event)"
        />
        <span class="option-label">{{ option.label }}</span>
      </label>
    </div>

    <div v-if="activeOptionFollowUps.length" class="selected-follow-up-panel">
      <p v-if="selectedOptionLabels.length" class="selected-follow-up-context">
        您刚才提到的是：
        <span class="selected-follow-up-tags">{{ selectedOptionLabels.join('、') }}</span>
      </p>
      <div class="selected-follow-up-questions">
        <NestedQuestion
          v-for="subQuestion in activeOptionFollowUps"
          :key="subQuestion.id"
          :question="subQuestion"
          :answer="ensureNestedAnswer(subQuestion.id)"
          @update="handleNestedUpdate(subQuestion.id, $event)"
        />
      </div>
    </div>

    <div v-if="question.type === 'text'" class="answer-text">
      <input
        v-if="question.inputKind === 'short'"
        v-model="answer.customValue"
        type="text"
        class="short-text-input"
        :placeholder="question.placeholder || '请输入您的回答...'"
        :maxlength="question.maxLength || 2000"
        @input="handleTextChange"
      />
      <textarea
        v-else
        v-model="answer.customValue"
        :placeholder="question.placeholder || '请输入您的回答...'"
        :maxlength="question.maxLength || 2000"
        rows="6"
        @input="handleTextChange"
      ></textarea>
      <div class="char-count">
        {{ (answer.customValue || '').length }} / {{ question.maxLength || 2000 }}
      </div>
    </div>

    <div v-if="question.type === 'hybrid'" class="answer-hybrid">
      <div class="answer-options">
        <label
          v-for="option in question.options"
          :key="option.id"
          class="option-item"
          :class="{ selected: isOptionSelected(option.value) }"
        >
          <input
            type="radio"
            :name="question.id"
            :value="option.value"
            :checked="isOptionSelected(option.value)"
            @change="handleSingleChange(option)"
          />
          <span class="option-label">{{ option.label }}</span>
        </label>
      </div>
      <div class="answer-text">
        <textarea
          v-model="answer.textDetail"
          :placeholder="question.placeholder || '请补充说明...'"
          :maxlength="question.maxLength || 1000"
          rows="4"
          @input="handleTextChange"
        ></textarea>
        <div class="char-count">
          {{ (answer.textDetail || '').length }} / {{ question.maxLength || 1000 }}
        </div>
      </div>
    </div>

    <div v-if="showQuestionLevelFollowUps" class="follow-up-questions">
      <NestedQuestion
        v-for="subQuestion in question.followUpQuestions"
        :key="subQuestion.id"
        :question="subQuestion"
        :answer="ensureNestedAnswer(subQuestion.id)"
        @update="handleNestedUpdate(subQuestion.id, $event)"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { NestedQuestion as QuestionType, QuestionOption } from '@/data/question-templates';

interface Props {
  question: QuestionType;
  answer: any;
}

interface Emits {
  (e: 'update', value: any): void;
}

const props = defineProps<Props>();
const emit = defineEmits<Emits>();

if (!props.answer.selectedOptions) {
  props.answer.selectedOptions = [];
}
if (!props.answer.nestedAnswers) {
  props.answer.nestedAnswers = {};
}

const showQuestionLevelFollowUps = computed(() => {
  if (!props.question.followUpQuestions?.length) {
    return false;
  }

  if (props.question.type === 'single' || props.question.type === 'multi') {
    return Boolean(props.answer.selectedOptions?.length);
  }

  if (props.question.type === 'text') {
    return Boolean(props.answer.customValue?.trim());
  }

  if (props.question.type === 'hybrid') {
    return Boolean(props.answer.selectedOptions?.length || props.answer.textDetail?.trim());
  }

  return false;
});

const selectedOptionLabels = computed(() => {
  if (!props.question.options?.length) {
    return [];
  }

  return props.question.options
    .filter(option => isOptionSelected(option.value))
    .map(option => option.label);
});

const activeOptionFollowUps = computed(() => {
  if (!props.question.options?.length) {
    return [];
  }

  return props.question.options
    .filter(option => isOptionSelected(option.value))
    .flatMap(option => option.followUpQuestions || []);
});

function handleSingleChange(option: QuestionOption) {
  props.answer.selectedOptions = [option.value];
  emit('update', props.answer);
}

function handleMultiChange(option: QuestionOption, event: Event) {
  const isChecked = (event.target as HTMLInputElement).checked;
  const currentValues = Array.isArray(props.answer.selectedOptions)
    ? [...props.answer.selectedOptions]
    : [];

  if (isChecked) {
    if (!currentValues.includes(option.value)) {
      currentValues.push(option.value);
    }
  } else {
    const index = currentValues.indexOf(option.value);
    if (index >= 0) {
      currentValues.splice(index, 1);
    }
  }

  props.answer.selectedOptions = currentValues;
  emit('update', props.answer);
}

function handleTextChange() {
  emit('update', props.answer);
}

function handleNestedUpdate(questionId: string, value: any) {
  props.answer.nestedAnswers[questionId] = value;
  emit('update', props.answer);
}

function ensureNestedAnswer(questionId: string) {
  if (!props.answer.nestedAnswers[questionId]) {
    props.answer.nestedAnswers[questionId] = {
      selectedOptions: [],
      customValue: '',
      textDetail: '',
      nestedAnswers: {},
    };
  }

  return props.answer.nestedAnswers[questionId];
}

function isOptionSelected(optionValue: string) {
  return props.answer.selectedOptions?.includes(optionValue);
}
</script>

<style scoped>
.nested-question {
  margin-bottom: 24px;
}

.question-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
}

.question-content {
  font-size: 18px;
  font-weight: 600;
  color: #3D3D3D;
  margin: 0;
  line-height: 1.5;
}

.required-mark {
  color: #D4663D;
  font-size: 18px;
  font-weight: bold;
}

.question-hint {
  font-size: 14px;
  color: #888888;
  margin: 0 0 16px 0;
  line-height: 1.6;
}

.answer-options {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 16px;
}

.option-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  border: 2px solid #E8E0D5;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
  background: #FFFFFF;
}

.option-item:hover {
  border-color: #D4663D;
  background: #FFF5F0;
}

.option-item.selected {
  border-color: #D4663D;
  background: #FFF5F0;
}

.option-item input[type="radio"],
.option-item input[type="checkbox"] {
  width: 20px;
  height: 20px;
  cursor: pointer;
  accent-color: #D4663D;
}

.option-label {
  font-size: 16px;
  color: #3D3D3D;
  flex: 1;
}

.answer-text {
  margin-bottom: 16px;
}

.selected-follow-up-panel {
  margin-top: 20px;
  margin-bottom: 16px;
  padding: 18px 18px 2px;
  border-radius: 12px;
  background: #FFF9F4;
  border: 1px solid #E8E0D5;
}

.selected-follow-up-context {
  margin: 0 0 16px 0;
  font-size: 15px;
  color: #6B5B4D;
  line-height: 1.6;
}

.selected-follow-up-tags {
  color: #D4663D;
  font-weight: 600;
}

.selected-follow-up-questions {
  padding-top: 4px;
}

.answer-text textarea {
  width: 100%;
  padding: 16px;
  border: 2px solid #E8E0D5;
  border-radius: 8px;
  font-size: 16px;
  color: #3D3D3D;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  outline: none;
  resize: vertical;
  line-height: 1.6;
  min-height: 120px;
  box-sizing: border-box;
  transition: border-color 0.2s;
}

.answer-text textarea:focus {
  border-color: #D4663D;
}

.short-text-input {
  width: 100%;
  min-height: 52px;
  padding: 0 16px;
  border: 2px solid #E8E0D5;
  border-radius: 8px;
  font-size: 16px;
  color: #3D3D3D;
  outline: none;
  box-sizing: border-box;
  transition: border-color 0.2s;
}

.short-text-input:focus {
  border-color: #D4663D;
}

.short-text-input::placeholder,
.answer-text textarea::placeholder {
  color: #CCCCCC;
}

.char-count {
  text-align: right;
  font-size: 13px;
  color: #888888;
  margin-top: 8px;
}

.answer-hybrid {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.follow-up-questions {
  margin-top: 24px;
  padding-left: 24px;
  border-left: 3px solid #E8E0D5;
}
</style>
