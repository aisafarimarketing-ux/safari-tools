import { Link } from 'react-router-dom';
import { Box, Button, Stack, Typography } from '@mui/material';
import mark from 'assets/stl-mark.svg';
import { C, FONT_DISPLAY } from '../../config/muiConfig';

const Navbar = () => (
  <Box
    component="header"
    sx={{
      px: { xs: 2, md: 6 },
      py: 1.5,
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      borderBottom: `1px solid ${C.line}`,
      bgcolor: C.rice
    }}
  >
    <Link to="/" style={{ textDecoration: 'none', color: C.ink }} aria-label="Safari Tools home">
      <Stack direction="row" alignItems="center" gap={1.25}>
        <img src={mark} alt="" width={44} height={34} style={{ objectFit: 'contain' }} />
        <Box>
          <Typography sx={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 30, lineHeight: 0.9 }}>
            Safari Tools
          </Typography>
          <Typography sx={{ fontSize: 13, color: C.inkSoft, lineHeight: 1.2 }}>by Safari Tech Lab</Typography>
        </Box>
      </Stack>
    </Link>
    <Button href="https://safaritechlab.com/apps" variant="contained" sx={{ borderRadius: 99, px: 2.5 }}>
      Our apps
    </Button>
  </Box>
);

export default Navbar;
