// A registry-elemek `@/lib/utils`-a a tesztlapokon: ugyanaz a `cn`, amit a projektek írnak (README „Feltétel a projektben”)
import { extendTailwindMerge } from 'tailwind-merge';
import beecoTwMerge from '@beeco/design-system/tailwind-merge';

const twMerge = extendTailwindMerge(beecoTwMerge as Parameters<typeof extendTailwindMerge>[0]);

export function cn(...inputs: Array<string | undefined | null | false>) {
  return twMerge(...inputs.filter((v): v is string => !!v));
}
