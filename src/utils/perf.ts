interface NetworkInformationLike {
  saveData?: boolean;
  effectiveType?: string;
}

export function getDeviceProfile() {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return { isLowEnd: false, isSlowNet: false, pageSize: 16 };
  }

  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: NetworkInformationLike;
  };

  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  const lowMemory = typeof nav.deviceMemory === 'number' && nav.deviceMemory <= 2;
  const lowCores = typeof nav.hardwareConcurrency === 'number' && nav.hardwareConcurrency <= 4;
  const isSmallMobile = window.innerWidth < 640;

  const conn = nav.connection;
  const saveData = Boolean(conn?.saveData);
  const effective = conn?.effectiveType ?? '';
  const isSlowNet = saveData || effective === 'slow-2g' || effective === '2g' || effective === '3g';

  const isLowEnd = reducedMotion || lowMemory || (lowCores && isSmallMobile);
  const pageSize = isLowEnd || isSlowNet ? 10 : isSmallMobile ? 12 : 16;

  return { isLowEnd, isSlowNet, pageSize };
}
