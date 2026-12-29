import { Box } from '@mui/material';

export function Highlight({ text, term }: { text: string; term: string }) {
  const index = text.toLowerCase().indexOf(term.toLowerCase());
  if (!term || index === -1) return text;

  return (
    <>
      {text.slice(0, index)}
      <Box component="mark" sx={{ bgcolor: 'action.selected', color: 'inherit' }}>
        {text.slice(index, index + term.length)}
      </Box>
      {text.slice(index + term.length)}
    </>
  );
}
