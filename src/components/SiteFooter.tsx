import { Box, Link, Stack, Typography } from '@mui/material';
import { C } from '../config/muiConfig';

export default function SiteFooter() {
  return (
    <Box component="footer" sx={{ bgcolor: C.paperSoft, color: C.ink, mt: 6, px: { xs: 2, md: 6 }, py: 4 }}>
      <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" gap={2}>
        <Box>
          <Typography fontWeight={600} fontSize={17}>
            Safari Tools by Safari Tech Lab
          </Typography>
          <Typography fontSize={16} sx={{ color: C.inkSoft, maxWidth: 560 }}>
            Every file is processed in your browser. Nothing is uploaded. We count page views and tool uses, never files or people.
          </Typography>
        </Box>
        <Stack direction="row" gap={3} flexWrap="wrap" alignItems="flex-start">
          {[
            ['Our apps', 'https://safaritechlab.com/apps'],
            ['Safari Tech Lab', 'https://safaritechlab.com'],
            ['Privacy', 'https://safaritechlab.com/privacy'],
            ['Open source', '/licenses.html']
          ].map(([label, href]) => (
            <Link key={href} href={href} sx={{ color: C.ink, fontSize: 16, fontWeight: 500 }}>
              {label}
            </Link>
          ))}
        </Stack>
      </Stack>
      <Typography fontSize={14} sx={{ color: C.inkSoft, mt: 3 }}>
        Built on OmniTools by Ibrahima Gaye Coulibaly and contributors (MIT licence).
      </Typography>
    </Box>
  );
}
