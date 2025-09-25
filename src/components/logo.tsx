import React from 'react';
import { cn } from '@/lib/utils';

const Logo = ({ className, ...props }: React.SVGProps<SVGSVGElement>) => (
  <svg
    width="32"
    height="32"
    viewBox="0 0 100 100"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn('text-primary', className)}
    {...props}
  >
    <path
      d="M10 50C10 44.6957 12.1071 39.6086 15.8579 35.8579C19.6086 32.1071 24.6957 30 30 30C35.3043 30 40.3914 32.1071 44.1421 35.8579C47.8929 39.6086 50 44.6957 50 50C50 55.3043 47.8929 60.3914 44.1421 64.1421C40.3914 67.8929 35.3043 70 30 70"
      stroke="currentColor"
      strokeWidth="10"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M50 50C50 44.6957 52.1071 39.6086 55.8579 35.8579C59.6086 32.1071 64.6957 30 70 30C75.3043 30 80.3914 32.1071 84.1421 35.8579C87.8929 39.6086 90 44.6957 90 50"
      stroke="hsl(var(--accent))"
      strokeWidth="10"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M10 70H90"
      stroke="currentColor"
      strokeWidth="10"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeDasharray="1 16"
    />
  </svg>
);

export default Logo;
