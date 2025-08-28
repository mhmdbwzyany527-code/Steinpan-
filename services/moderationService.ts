
import { blocklist } from '../lib/blocklist';

export const isMessageBlocked = (message: string): boolean => {
  if (!message) {
    return false;
  }
  
  for (const pattern of blocklist) {
    if (pattern.test(message)) {
      console.warn(`Blocked message attempt: "${message}" matched pattern: ${pattern}`);
      return true;
    }
  }
  
  return false;
};
