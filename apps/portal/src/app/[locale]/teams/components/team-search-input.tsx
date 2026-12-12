'use client';

import { useRef, useState, useEffect } from 'react';
import { FilterInput } from '../../../../ui/filter-controls';
import { minimumQueryLength, normalizeQuery } from '../../../../ui/portal-search-targets';

const normalizeSearch = (value: string) => {
  const term = normalizeQuery(value);
  return term.length >= minimumQueryLength ? term : '';
};

interface TeamSearchInputProps {
  initialValue: string;
  placeholder: string;
  onSearchChange: (value: string) => void;
  onClear: () => void;
}

export const TeamSearchInput: React.FC<TeamSearchInputProps> = ({
  initialValue,
  placeholder,
  onSearchChange,
  onClear
}) => {
  const [value, setValue] = useState(initialValue);
  const debounceTimerRef = useRef<NodeJS.Timeout | undefined>(undefined);
  const lastEmittedRef = useRef(initialValue);

  useEffect(() => () => clearTimeout(debounceTimerRef.current), []);

  useEffect(() => {
    if (initialValue === lastEmittedRef.current) return;
    clearTimeout(debounceTimerRef.current);
    lastEmittedRef.current = initialValue;
    setValue(initialValue);
  }, [initialValue]);

  const handleInput = (newValue: string) => {
    setValue(newValue);
    clearTimeout(debounceTimerRef.current);
    debounceTimerRef.current = setTimeout(() => {
      lastEmittedRef.current = normalizeSearch(newValue);
      onSearchChange(lastEmittedRef.current);
    }, 300);
  };

  const handleClear = () => {
    clearTimeout(debounceTimerRef.current);
    lastEmittedRef.current = '';
    setValue('');
    onClear();
  };

  return (
    <FilterInput
      placeholder={placeholder}
      value={value}
      onChange={handleInput}
      onClear={handleClear}
    />
  );
};
