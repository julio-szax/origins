import type { ActionDefinition } from '../../types/action';

export interface NeutralTestActionContext {
  description: string;
}

export interface NeutralTestActionOutcome {
  completed: boolean;
  progressFraction: number;
  description: string;
}

export const neutralTestAction: ActionDefinition<NeutralTestActionContext, NeutralTestActionOutcome> = {
  id: 'neutral-test-action',
  name: 'Ação de teste',
  estimateDurationMinutes: () => 30,
  resumable: true,
  resolve: ({ context, completed, progressFraction }) => ({
    outcome: { completed, progressFraction, description: context.description },
    narrative: completed
      ? `A ação de teste “${context.description}” foi concluída.`
      : `A ação de teste “${context.description}” foi interrompida em ${Math.round(progressFraction * 100)}%.`,
  }),
};
