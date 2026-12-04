import { Box, Link, Typography } from '@mui/material';
import { appsFor } from '../lib/safari';
import { C } from '../config/muiConfig';

// Relevant Safari Tech Lab apps for this tool's category. Plain links, no tracking params.
export default function AppPicks({ category }: { category: string }) {
  const apps = appsFor(category);
  return (
    <Box component="aside" aria-label="From Safari Tech Lab" sx={{ mt: 5 }}>
      <Typography variant="h5" component="h2" sx={{ fontSize: 28, mb: 1.5 }}>
        From Safari Tech Lab
      </Typography>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: `repeat(${apps.length}, 1fr)` },
          borderTop: `1px solid ${C.line}`
        }}
      >
        {apps.map((a) => (
          <Link
            key={a.id}
            href={a.url}
            target="_blank"
            rel="noopener"
            underline="none"
            sx={{
              py: 2,
              pr: 2,
              color: C.ink,
              borderBottom: { xs: `1px solid ${C.line}`, md: 'none' },
              '&:hover .n': { color: C.sunDeep }
            }}
          >
            <Typography className="n" fontWeight={600} fontSize={17}>
              {a.name} →
            </Typography>
            <Typography fontSize={16} sx={{ color: C.inkSoft }}>
              {a.line}
            </Typography>
          </Link>
        ))}
      </Box>
    </Box>
  );
}
