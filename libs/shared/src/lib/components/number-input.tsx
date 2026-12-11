'use client';

import * as React from 'react';
import { NumberField as BaseNumberField } from '@base-ui/react/number-field';
import { SxProps, Theme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import FormControl from '@mui/material/FormControl';
import FormHelperText from '@mui/material/FormHelperText';
import FormLabel from '@mui/material/FormLabel';
import OutlinedInput from '@mui/material/OutlinedInput';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';

export interface NumberInputProps extends Omit<
  BaseNumberField.Root.Props,
  'render' | 'className' | 'style'
> {
  label?: React.ReactNode;
  helperText?: React.ReactNode;
  error?: boolean;
  size?: 'small' | 'medium';
  sx?: SxProps<Theme>;
}

/**
 * Number spinner composed from Base UI's NumberField and styled with Material UI,
 * following https://mui.com/material-ui/react-number-field/.
 */
export const NumberInput = React.forwardRef<HTMLDivElement, NumberInputProps>(
  function NumberInput(
    { id: idProp, label, helperText, error, size = 'small', sx, ...other },
    ref
  ) {
    const generatedId = React.useId();
    const id = idProp ?? generatedId;
    const helperTextId = `${id}-helper-text`;

    return (
      <BaseNumberField.Root
        id={id}
        {...other}
        render={(props, state) => (
          <FormControl
            size={size}
            ref={ref}
            disabled={state.disabled}
            required={state.required}
            error={error}
            variant="outlined"
            sx={[
              {
                alignItems: 'center',
                '& .MuiButton-root': {
                  borderColor: 'divider',
                  minWidth: 0,
                  bgcolor: 'action.hover',
                  '&:not(.Mui-disabled)': { color: 'primary.main' }
                }
              },
              ...(Array.isArray(sx) ? sx : [sx])
            ]}
          >
            {props.children}
          </FormControl>
        )}
      >
        {label && (
          <FormLabel
            htmlFor={id}
            sx={{
              fontSize: '0.875rem',
              color: 'text.primary',
              fontWeight: 500,
              lineHeight: 1.5,
              mb: 0.5
            }}
          >
            {label}
          </FormLabel>
        )}

        <Box sx={{ display: 'flex' }}>
          <BaseNumberField.Decrement
            render={
              <Button
                variant="outlined"
                aria-label="Decrease"
                size={size}
                sx={{
                  borderTopRightRadius: 0,
                  borderBottomRightRadius: 0,
                  borderRight: '0px',
                  '&.Mui-disabled': { borderRight: '0px' }
                }}
              />
            }
          >
            <RemoveIcon fontSize={size} />
          </BaseNumberField.Decrement>

          <BaseNumberField.Input
            id={id}
            render={(props, state) => (
              <OutlinedInput
                inputRef={props.ref}
                value={state.inputValue}
                onBlur={props.onBlur}
                onChange={props.onChange}
                onKeyUp={props.onKeyUp}
                onKeyDown={props.onKeyDown}
                onFocus={props.onFocus}
                error={error}
                aria-describedby={helperText ? helperTextId : undefined}
                slotProps={{
                  input: {
                    ...props,
                    size:
                      Math.max(
                        (other.min?.toString() ?? '').length,
                        (other.max?.toString() ?? '').length,
                        state.inputValue.length || 1
                      ) + 1,
                    sx: { textAlign: 'center' }
                  }
                }}
                sx={{ pr: 0, borderRadius: 0, flex: 1 }}
              />
            )}
          />

          <BaseNumberField.Increment
            render={
              <Button
                variant="outlined"
                aria-label="Increase"
                size={size}
                sx={{
                  borderTopLeftRadius: 0,
                  borderBottomLeftRadius: 0,
                  borderLeft: '0px',
                  '&.Mui-disabled': { borderLeft: '0px' }
                }}
              />
            }
          >
            <AddIcon fontSize={size} />
          </BaseNumberField.Increment>
        </Box>

        {helperText && (
          <FormHelperText id={helperTextId} sx={{ mx: 0, textAlign: 'center' }}>
            {helperText}
          </FormHelperText>
        )}
      </BaseNumberField.Root>
    );
  }
);
