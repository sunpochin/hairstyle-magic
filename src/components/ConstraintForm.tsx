import { useId } from 'react';
import { t, UI_COPY } from '../../shared/i18n';
import type {
  DailyMinutes,
  FaceShape,
  HairConstraints,
  HairCurl,
  HairDensity,
  HairTexture,
  Locale,
  StyleGoal,
} from '../../shared/types';

interface ConstraintFormProps {
  value: HairConstraints;
  locale: Locale;
  onChange: (next: HairConstraints) => void;
}

const FACE_SHAPES: readonly { value: FaceShape; label: { en: string; 'zh-TW': string } }[] = [
  { value: 'oval', label: { en: 'Oval', 'zh-TW': '鵝蛋臉' } },
  { value: 'round', label: { en: 'Round', 'zh-TW': '圓臉' } },
  { value: 'square', label: { en: 'Square', 'zh-TW': '方臉' } },
  { value: 'heart', label: { en: 'Heart', 'zh-TW': '心型臉' } },
  { value: 'diamond', label: { en: 'Diamond', 'zh-TW': '菱型臉' } },
  { value: 'oblong', label: { en: 'Oblong', 'zh-TW': '長臉' } },
];

const TEXTURES: readonly { value: HairTexture; label: { en: string; 'zh-TW': string } }[] = [
  { value: 'fine', label: { en: 'Fine', 'zh-TW': '細軟' } },
  { value: 'medium', label: { en: 'Medium', 'zh-TW': '適中' } },
  { value: 'coarse', label: { en: 'Coarse', 'zh-TW': '粗硬' } },
];

const DENSITIES: readonly { value: HairDensity; label: { en: string; 'zh-TW': string } }[] = [
  { value: 'thin', label: { en: 'Thin', 'zh-TW': '偏少' } },
  { value: 'medium', label: { en: 'Medium', 'zh-TW': '適中' } },
  { value: 'thick', label: { en: 'Thick', 'zh-TW': '偏多' } },
];

const CURLS: readonly { value: HairCurl; label: { en: string; 'zh-TW': string } }[] = [
  { value: 'straight', label: { en: 'Straight', 'zh-TW': '直髮' } },
  { value: 'wavy', label: { en: 'Wavy', 'zh-TW': '微捲' } },
  { value: 'curly', label: { en: 'Curly', 'zh-TW': '捲髮' } },
];

const MINUTES: readonly { value: DailyMinutes; label: { en: string; 'zh-TW': string } }[] = [
  { value: 0, label: { en: '0 min (Wash & go)', 'zh-TW': '0 分鐘（吹乾就好）' } },
  { value: 3, label: { en: '3 min (Quick)', 'zh-TW': '3 分鐘（日常微抓）' } },
  { value: 10, label: { en: '10 min (Full style)', 'zh-TW': '10 分鐘（願意精抓）' } },
];

const GOALS: readonly { value: StyleGoal; label: { en: string; 'zh-TW': string } }[] = [
  { value: 'safe', label: { en: 'Safe upgrade', 'zh-TW': '穩健變帥' } },
  { value: 'refresh', label: { en: 'Balanced shift', 'zh-TW': '明顯改變' } },
  { value: 'bold', label: { en: 'Bold reset', 'zh-TW': '大改造' } },
];

export function ConstraintForm({ value, locale, onChange }: ConstraintFormProps) {
  const prefix = useId();

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <SelectField
        id={`${prefix}-face`}
        label={t(UI_COPY.faceShapeLabel, locale)}
        value={value.faceShape}
        options={FACE_SHAPES.map((o) => ({ value: o.value, label: o.label[locale] }))}
        onChange={(next) => {
          const matched = FACE_SHAPES.find((o) => o.value === next);
          if (matched) onChange({ ...value, faceShape: matched.value });
        }}
      />
      <SelectField
        id={`${prefix}-texture`}
        label={t(UI_COPY.textureLabel, locale)}
        value={value.texture}
        options={TEXTURES.map((o) => ({ value: o.value, label: o.label[locale] }))}
        onChange={(next) => {
          const matched = TEXTURES.find((o) => o.value === next);
          if (matched) onChange({ ...value, texture: matched.value });
        }}
      />
      <SelectField
        id={`${prefix}-density`}
        label={t(UI_COPY.densityLabel, locale)}
        value={value.density}
        options={DENSITIES.map((o) => ({ value: o.value, label: o.label[locale] }))}
        onChange={(next) => {
          const matched = DENSITIES.find((o) => o.value === next);
          if (matched) onChange({ ...value, density: matched.value });
        }}
      />
      <SelectField
        id={`${prefix}-curl`}
        label={t(UI_COPY.curlLabel, locale)}
        value={value.curl}
        options={CURLS.map((o) => ({ value: o.value, label: o.label[locale] }))}
        onChange={(next) => {
          const matched = CURLS.find((o) => o.value === next);
          if (matched) onChange({ ...value, curl: matched.value });
        }}
      />
      <SelectField
        id={`${prefix}-minutes`}
        label={t(UI_COPY.minutesLabel, locale)}
        value={String(value.dailyMinutes)}
        options={MINUTES.map((o) => ({ value: String(o.value), label: o.label[locale] }))}
        onChange={(next) => {
          const matched = MINUTES.find((o) => String(o.value) === next);
          if (matched) onChange({ ...value, dailyMinutes: matched.value });
        }}
      />
      <SelectField
        id={`${prefix}-goal`}
        label={t(UI_COPY.goalLabel, locale)}
        value={value.goal}
        options={GOALS.map((o) => ({ value: o.value, label: o.label[locale] }))}
        onChange={(next) => {
          const matched = GOALS.find((o) => o.value === next);
          if (matched) onChange({ ...value, goal: matched.value });
        }}
      />
    </div>
  );
}

interface SelectFieldProps {
  id: string;
  label: string;
  value: string;
  options: readonly { value: string; label: string }[];
  onChange: (next: string) => void;
}

function SelectField({ id, label, value, options, onChange }: SelectFieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-slate-700 dark:text-slate-200">
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="min-h-11 rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 shadow-xs focus-visible:outline-2 focus-visible:outline-sky-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}
