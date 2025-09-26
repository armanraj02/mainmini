'use client';

import dynamic from 'next/dynamic';

const Header = dynamic(() => import('@/components/layout/header'), { ssr: false });

export default function HeaderDynamic() {
  return <Header />;
}
