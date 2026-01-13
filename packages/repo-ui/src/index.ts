// MUI 主题导出
export { lightTheme, darkTheme, createAppTheme } from './theme';
export type { } from './theme';

// MUI ThemeProvider 和基础组件
export { ThemeProvider, CssBaseline } from '@mui/material';

// 直接导出 MUI 组件
export { default as Button } from '@mui/material/Button';
export { default as Card } from '@mui/material/Card';
export { default as CardHeader } from '@mui/material/CardHeader';
export { default as CardContent } from '@mui/material/CardContent';
export { default as CardActions } from '@mui/material/CardActions';
export { default as Avatar } from '@mui/material/Avatar';
export { default as Chip } from '@mui/material/Chip';
export { default as TextField } from '@mui/material/TextField';
export { default as Dialog } from '@mui/material/Dialog';
export { default as DialogTitle } from '@mui/material/DialogTitle';
export { default as DialogContent } from '@mui/material/DialogContent';
export { default as DialogActions } from '@mui/material/DialogActions';
export { default as CircularProgress } from '@mui/material/CircularProgress';
export { default as Typography } from '@mui/material/Typography';
export { default as Box } from '@mui/material/Box';
export { default as Container } from '@mui/material/Container';
export { default as Grid } from '@mui/material/Grid';
export { default as Stack } from '@mui/material/Stack';
export { default as AppBar } from '@mui/material/AppBar';
export { default as Toolbar } from '@mui/material/Toolbar';
export { default as IconButton } from '@mui/material/IconButton';
export { default as Drawer } from '@mui/material/Drawer';
export { default as List } from '@mui/material/List';
export { default as ListItem } from '@mui/material/ListItem';
export { default as ListItemButton } from '@mui/material/ListItemButton';
export { default as ListItemIcon } from '@mui/material/ListItemIcon';
export { default as ListItemText } from '@mui/material/ListItemText';
export { default as Paper } from '@mui/material/Paper';
export { default as Alert } from '@mui/material/Alert';
export { default as Snackbar } from '@mui/material/Snackbar';
export { default as Menu } from '@mui/material/Menu';
export { default as MenuItem } from '@mui/material/MenuItem';
export { default as Select } from '@mui/material/Select';
export { default as FormControl } from '@mui/material/FormControl';
export { default as FormLabel } from '@mui/material/FormLabel';
export { default as InputLabel } from '@mui/material/InputLabel';
export { default as Checkbox } from '@mui/material/Checkbox';
export { default as Radio } from '@mui/material/Radio';
export { default as RadioGroup } from '@mui/material/RadioGroup';
export { default as Switch } from '@mui/material/Switch';
export { default as Slider } from '@mui/material/Slider';
export { default as Tabs } from '@mui/material/Tabs';
export { default as Tab } from '@mui/material/Tab';
export { default as Table } from '@mui/material/Table';
export { default as TableBody } from '@mui/material/TableBody';
export { default as TableCell } from '@mui/material/TableCell';
export { default as TableHead } from '@mui/material/TableHead';
export { default as TableRow } from '@mui/material/TableRow';
export { default as Pagination } from '@mui/material/Pagination';
export { default as Breadcrumbs } from '@mui/material/Breadcrumbs';
export { default as Link } from '@mui/material/Link';
export { default as Divider } from '@mui/material/Divider';
export { default as Tooltip } from '@mui/material/Tooltip';
export { default as Badge } from '@mui/material/Badge';
export { default as LinearProgress } from '@mui/material/LinearProgress';
export { default as Skeleton } from '@mui/material/Skeleton';

// 导出 MUI Icons
export * from '@mui/icons-material';

// 导出类型
export type {
  ButtonProps,
  CardProps,
  AvatarProps,
  ChipProps,
  TextFieldProps,
  DialogProps,
  TypographyProps,
  BoxProps,
  ContainerProps,
  GridProps,
  StackProps,
  SxProps,
  Theme,
} from '@mui/material';

// 工具函数
export { styled } from '@mui/material/styles';
export { useTheme } from '@mui/material/styles';
export { alpha, darken, lighten } from '@mui/material/styles';

// 自定义组件
export {
  FloatingPanel,
  LanguageMenu,
  UserMenu,
  DropdownContainer,
  DropdownHeader,
  DropdownItem,
  DropdownItemDanger,
  MenuDivider,
} from './components';

export type {
  FloatingPanelProps,
  LanguageMenuVariant,
  LanguageOption,
  UserMenuVariant,
  UserMenuProps,
} from './components';
