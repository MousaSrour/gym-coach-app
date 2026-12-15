import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert } from '@/components/Alert';
import { Button } from '@/components/Button';
import { Dialog } from '@/components/Dialog';
import { SelectField, TextAreaField, TextField } from '@/components/TextField';
import { YouTubePlayer } from '@/components/YouTubePlayer';
import { useForm } from '@/lib/useForm';
import { validators, type Validator } from '@/lib/validation';
import { normalizeUrl, youTubeId } from '@/lib/youtube';
import type { Exercise, MuscleGroup } from '@/types/models';
import { useSaveExercise } from './api';
import { MUSCLE_GROUPS } from './filterExercises';

const optionalUrl: Validator = (value) =>
  !value.trim() || normalizeUrl(value) ? undefined : { key: 'errors.invalidUrl' };

interface ExerciseDialogProps {
  /** Leave out to create a new exercise. */
  exercise?: Exercise;
  onClose: () => void;
}

export function ExerciseDialog({ exercise, onClose }: ExerciseDialogProps) {
  const { t } = useTranslation();
  const save = useSaveExercise();
  const [videoUrl, setVideoUrl] = useState(exercise?.video_url ?? '');
  const isOtherSite = !!normalizeUrl(videoUrl) && !youTubeId(videoUrl);

  const form = useForm({
    fields: {
      name_he: validators.required,
      name_en: validators.none,
      muscle_group: validators.required,
      video_url: optionalUrl,
      description: validators.none,
    },
    submit: (values) =>
      save.mutateAsync({
        id: exercise?.id,
        input: {
          name_he: values.name_he.trim(),
          name_en: values.name_en.trim() || null,
          muscle_group: values.muscle_group as MuscleGroup,
          video_url: normalizeUrl(values.video_url),
          description: values.description.trim(),
        },
      }),
    onSuccess: onClose,
  });

  return (
    <Dialog title={t(exercise ? 'exercises.editTitle' : 'exercises.newTitle')} onClose={onClose}>
      <form onSubmit={form.onSubmit} noValidate className="space-y-5">
        <TextField
          label={t('exercises.nameHe')}
          lang="he"
          dir="rtl"
          maxLength={120}
          defaultValue={exercise?.name_he}
          {...form.fieldProps('name_he')}
        />
        <TextField
          label={t('exercises.nameEn')}
          lang="en"
          dir="ltr"
          maxLength={120}
          defaultValue={exercise?.name_en ?? ''}
          {...form.fieldProps('name_en')}
        />
        <SelectField
          label={t('exercises.muscleGroup')}
          defaultValue={exercise?.muscle_group ?? 'chest'}
          {...form.fieldProps('muscle_group')}
        >
          {MUSCLE_GROUPS.map((group) => (
            <option key={group} value={group}>
              {t(`muscleGroups.${group}`)}
            </option>
          ))}
        </SelectField>
        <TextField
          label={t('exercises.videoUrl')}
          hint={t(isOtherSite ? 'exercises.videoNotYouTube' : 'exercises.videoHint')}
          type="url"
          dir="ltr"
          maxLength={500}
          value={videoUrl}
          onChange={(event) => setVideoUrl(event.target.value)}
          {...form.fieldProps('video_url')}
        />
        <YouTubePlayer url={videoUrl} title={t('exercises.videoPreview')} />
        <TextAreaField
          label={t('exercises.description')}
          rows={4}
          dir="auto"
          maxLength={4000}
          defaultValue={exercise?.description}
          {...form.fieldProps('description')}
        />
        {form.errorMessage && <Alert>{form.errorMessage}</Alert>}
        <Button type="submit" className="w-full" isLoading={form.isPending}>
          {t('common.save')}
        </Button>
      </form>
    </Dialog>
  );
}
