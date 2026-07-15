'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import KukaiFormPage from '@/components/kukai/KukaiForm';

export default function EditKukaiPage() {
  const params = useParams();
  const id = params.id as string;

  return <KukaiFormPage editKukaiId={id} />;
}
