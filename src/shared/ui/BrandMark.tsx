import { useId } from 'react';
import { Box } from '@mui/material';

// Znak Pure Health: kap (čistoća) sa listom (prirodna ishrana) i odsjajem. Isti crtež je u public/favicon.svg.
export function BrandMark({ size = 36 }: { size?: number }) {
  const id = useId();
  const bg = `${id}bg`, lf = `${id}lf`;
  return (
    <Box component="svg" viewBox="0 0 40 40" aria-hidden sx={{ width: size, height: size, flexShrink: 0 }}>
      <defs>
        <linearGradient id={bg} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#5BE49B" /><stop offset=".55" stopColor="#00A76F" /><stop offset="1" stopColor="#007867" /></linearGradient>
        <linearGradient id={lf} x1="0" y1="1" x2="1" y2="0"><stop offset="0" stopColor="#007867" /><stop offset="1" stopColor="#22C55E" /></linearGradient>
      </defs>
      <rect width="40" height="40" rx="11" fill={`url(#${bg})`} />
      <path d="M20 6.5S9.5 18.3 9.5 24.6a10.5 10.5 0 0 0 21 0C30.5 18.3 20 6.5 20 6.5z" fill="#fff" />
      <path d="M14.6 30C14.4 23.4 18.6 19.2 25.4 18.8 25.8 25.4 21.4 29.8 14.6 30z" fill={`url(#${lf})`} />
      <path d="M15.6 29.1Q19.2 24.8 22.8 21.6" fill="none" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M31.5 5.2Q32 8.5 35.3 9 32 9.5 31.5 12.8 31 9.5 27.7 9 31 8.5 31.5 5.2z" fill="#fff" opacity=".9" />
    </Box>
  );
}
