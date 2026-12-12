'use client';

import { Button } from '@ui-sdk/react/button';
import {
  CalendarDay,
  CalendarGrid,
  CalendarHeading,
  CalendarNext,
  CalendarPrevious,
  CalendarWeekday,
  CalendarWeekdays,
  CalendarWeeks,
  DatePicker,
  DatePickerContent,
  DatePickerInput,
  DatePickerTrigger,
} from '@ui-sdk/react/date-picker';
import { Field, FieldError, FieldLabel } from '@ui-sdk/react/field';
import { Input } from '@ui-sdk/react/input';
import {
  SegmentedControl,
  SegmentedControlItem,
} from '@ui-sdk/react/segmented-control';
import { TimeInput } from '@ui-sdk/react/time-input';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import {
  isTheme,
  localFromMoment,
  maxTextLength,
  momentFromLocal,
  momentProblem,
  themes,
  type Countdown,
} from '@/lib/countdown';

const problems = {
  missing: 'Enter both a date and a time.',
  past: 'Pick a moment in the future.',
  'too-far': 'Pick a moment within the next 8 years.',
};

export function Editor({
  initial,
  onStart,
}: {
  initial: Countdown;
  onStart: (countdown: Countdown) => void;
}) {
  const [problem, setProblem] = useState<keyof typeof problems | null>(null);
  const start = localFromMoment(initial.moment);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const text = (name: string) => String(form.get(name) ?? '').trim();
    const date = text('date');
    const time = text('time');
    if (!date || !time) return setProblem('missing');

    const moment = momentFromLocal(date, time);
    const found = momentProblem(moment, Math.floor(Date.now() / 1000));
    if (found) return setProblem(found);

    const theme = text('theme');
    onStart({
      moment,
      headline: text('headline'),
      endMessage: text('endMessage'),
      theme: isTheme(theme) ? theme : initial.theme,
    });
  };

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-5">
      <Field>
        <FieldLabel>Headline</FieldLabel>
        <Input
          name="headline"
          maxLength={maxTextLength}
          defaultValue={initial.headline}
        />
      </Field>

      <Field invalid={problem !== null}>
        <FieldLabel>Date</FieldLabel>
        <DatePicker name="date" defaultValue={start.date} className="w-full">
          <div className="flex">
            <DatePickerInput />
            <DatePickerTrigger aria-label="Open calendar" />
          </div>
          <DatePickerContent aria-label="Calendar">
            <div className="flex items-center justify-between gap-2">
              <CalendarPrevious aria-label="Previous month">
                <ChevronLeft aria-hidden />
              </CalendarPrevious>
              <CalendarHeading />
              <CalendarNext aria-label="Next month">
                <ChevronRight aria-hidden />
              </CalendarNext>
            </div>
            <CalendarGrid>
              <CalendarWeekdays>
                {index => <CalendarWeekday index={index} />}
              </CalendarWeekdays>
              <CalendarWeeks>
                {cell => <CalendarDay value={cell.date} />}
              </CalendarWeeks>
            </CalendarGrid>
          </DatePickerContent>
        </DatePicker>
        {problem && <FieldError>{problems[problem]}</FieldError>}
      </Field>

      <Field>
        <FieldLabel>Time</FieldLabel>
        <TimeInput name="time" defaultValue={start.time} />
      </Field>
      <p className="-mt-3 text-xs text-white/70">
        In your time zone, {Intl.DateTimeFormat().resolvedOptions().timeZone}.
      </p>

      <Field>
        <FieldLabel>End message</FieldLabel>
        <Input
          name="endMessage"
          maxLength={maxTextLength}
          defaultValue={initial.endMessage}
        />
      </Field>

      <Field>
        <FieldLabel>Theme</FieldLabel>
        <SegmentedControl name="theme" defaultValue={initial.theme}>
          {themes.map(theme => (
            <SegmentedControlItem
              key={theme}
              value={theme}
              className="capitalize"
            >
              {theme}
            </SegmentedControlItem>
          ))}
        </SegmentedControl>
      </Field>

      <Button type="submit" data-variant="solid">
        Start countdown
      </Button>
    </form>
  );
}
