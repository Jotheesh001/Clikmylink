declare module 'lucide-react' {
  import { FC, SVGProps } from 'react';
  
  export interface IconProps extends SVGProps<SVGSVGElement> {
    size?: string | number;
    color?: string;
    strokeWidth?: string | number;
  }
  
  export type Icon = FC<IconProps>;
  
  export const LayoutDashboard: Icon;
  export const User: Icon;
  export const Settings: Icon;
  export const Bell: Icon;
  export const Users: Icon;
  export const Menu: Icon;
  export const X: Icon;
  export const ChevronRight: Icon;
  export const ChevronDown: Icon;
  export const Link: Icon;
  export const DollarSign: Icon;
  export const Wrench: Icon;
  export const GitBranch: Icon;
  export const CreditCard: Icon;
  export const LifeBuoy: Icon;
  export const BarChart3: Icon;
  export const Lock: Icon;
  export const Mail: Icon;
  export const LogOut: Icon;
  export const Camera: Icon;
  export const Phone: Icon;
  export const MapPin: Icon;
  export const Calendar: Icon;
  export const Globe: Icon;
}

declare module 'lucide-react/dist/esm/icons/index.js' {
  import { FC, SVGProps } from 'react';

  interface IconProps extends SVGProps<SVGSVGElement> {
    size?: number | string;
    color?: string;
    strokeWidth?: number;
    absoluteStrokeWidth?: boolean;
  }

  export const Search: FC<IconProps>;
  export const Filter: FC<IconProps>;
  export const Plus: FC<IconProps>;
  export const Copy: FC<IconProps>;
  export const ExternalLink: FC<IconProps>;
  export const Edit: FC<IconProps>;
  export const Trash2: FC<IconProps>;
  export const Eye: FC<IconProps>;
  export const EyeOff: FC<IconProps>;
  export const QrCode: FC<IconProps>;
  export const Calendar: FC<IconProps>;
  export const TrendingUp: FC<IconProps>;
  export const MoreHorizontal: FC<IconProps>;
  export const Download: FC<IconProps>;
  export const ArrowLeft: FC<IconProps>;
} 