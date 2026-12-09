'use client';

import { FastField, FieldProps } from 'formik';
import { NumberInput, NumberInputProps } from '../number-input';

export type FormikNumberInputProps = {
  name: string;
} & Omit<NumberInputProps, 'name' | 'value' | 'defaultValue'>;

export const FormikNumberInput: React.FC<FormikNumberInputProps> = ({
  name,
  onValueChange,
  ...props
}) => {
  return (
    <FastField name={name}>
      {({ field, form, meta }: FieldProps) => (
        <NumberInput
          error={meta.touched && !!meta.error}
          {...props}
          name={field.name}
          value={field.value ?? null}
          onValueChange={(value, eventDetails) => {
            form.setFieldValue(field.name, value);
            onValueChange?.(value, eventDetails);
          }}
        />
      )}
    </FastField>
  );
};
