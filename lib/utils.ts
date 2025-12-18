export const formatDate = (date: Date | string): string => {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const formatPercentage = (value: number): string => {
  return `${(value * 100).toFixed(2)}%`;
};

export const getConfidenceColor = (confidence: number): string => {
  if (confidence >= 0.8) return 'text-red-500'; // High confidence fake
  if (confidence >= 0.5) return 'text-yellow-500'; // Medium confidence
  return 'text-green-500'; // Low confidence (likely real)
};

export const getDetectionBadgeColor = (isPredictedFake: boolean): string => {
  return isPredictedFake ? 'bg-red-500/20 text-red-400' : 'bg-green-500/20 text-green-400';
};

export const truncateString = (str: string, length: number): string => {
  return str.length > length ? `${str.substring(0, length)}...` : str;
};
