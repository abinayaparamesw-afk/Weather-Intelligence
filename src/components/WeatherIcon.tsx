import * as Icons from 'lucide-react';

interface WeatherIconProps {
  name: string;
  className?: string;
  size?: number;
}

export function WeatherIcon({ name, className = '', size = 24 }: WeatherIconProps) {
  // Safe lookup of Lucide Icons
  const IconComponent = (Icons as any)[name];
  
  if (!IconComponent) {
    return <Icons.HelpCircle className={className} size={size} id={`icon-fallback-${name}`} />;
  }

  return <IconComponent className={className} size={size} id={`icon-${name}`} />;
}
