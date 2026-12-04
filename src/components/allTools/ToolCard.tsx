import {
  Box,
  Card,
  CardContent,
  Link,
  Stack,
  Typography,
  useTheme
} from '@mui/material';
import { ToolCardProps } from './AllTools';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { useNavigate } from 'react-router-dom';
import { Icon } from '@iconify/react';

export default function ToolCard({
  title,
  description,
  link,
  icon
}: ToolCardProps) {
  const theme = useTheme();
  const navigate = useNavigate();
  return (
    <Card
      onClick={() => navigate(link)}
      raised
      sx={{
        borderRadius: 2,
        bgcolor: '#ffffff',
        color: '#191001', // ink on white 19:1
        boxShadow:
          theme.palette.mode === 'dark'
            ? null
            : '6px 6px 14px #e3c5a0, -6px -6px 12px #ffffff',
        cursor: 'pointer',
        height: '100%',
        '&:hover': {
          transform: 'translateY(-2px)'
        }
      }}
    >
      <CardContent>
        <Box
          display="flex"
          justifyContent="space-between"
          sx={{
            paddingBottom: 1,
            borderBottomWidth: 1,
            borderColor: '#bca481'
          }}
        >
          <Stack direction={'row'} spacing={2} alignItems={'center'}>
            <Icon icon={icon} fontSize={25} color="#b53700" />
            <Typography variant="h5" component="h2" sx={{ fontSize: 26 }}>
              {title}
            </Typography>
          </Stack>
          <Link href={link} underline="none" sx={{ color: '#b53700' }}>
            <ChevronRightIcon />
          </Link>
        </Box>
        <Typography mt={2} fontSize={16} color="#3f3017">
          {description}
        </Typography>
      </CardContent>
    </Card>
  );
}
