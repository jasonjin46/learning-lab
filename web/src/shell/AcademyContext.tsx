import { createContext, useContext } from 'react';
import type { AcademyStorageState } from './types';

export interface AcademyContextValue {
  storage: AcademyStorageState;
  markChallengeCompleted: (courseSlug: string, challengeId: string) => void;
}

export const AcademyContext = createContext<AcademyContextValue | null>(null);

export function useAcademyContext(): AcademyContextValue | null {
  return useContext(AcademyContext);
}
