'use client';

import { Loading as BaseLoading, PageLoading as BasePageLoading } from '@/components/loading';

export function Loading(props) {
  return <BaseLoading {...props} />;
}

export function PageLoading(props) {
  return <BasePageLoading {...props} />;
}
