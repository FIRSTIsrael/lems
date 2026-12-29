import { MutationError, MutationErrorCode } from '@lems/types/api/lems';
import type { GraphQLContext } from '../../apollo-server';

/* Every role that has access to the volunteer dashboard, and therefore to the reports pages. */
export const DASHBOARD_ROLES = [
  'referee',
  'head-referee',
  'judge',
  'lead-judge',
  'judge-advisor',
  'scorekeeper',
  'tournament-manager',
  'pit-admin',
  'field-head-queuer',
  'field-queuer',
  'judging-head-queuer',
  'judging-queuer',
  'field-manager',
  'reports',
  'mc',
  'practice-tables-manager'
] as const;

export type SubscriptionRole = (typeof DASHBOARD_ROLES)[number] | 'audience-display';

interface DivisionArgs {
  divisionId: string;
}

interface SubscriptionResolver<TArgs, TEvents, TResolve> {
  subscribe: (root: unknown, args: TArgs) => TEvents;
  resolve: TResolve;
}

/**
 * Restricts a subscription to authenticated users with one of the given roles,
 * who are assigned to the division they are subscribing to.
 * The checks run before the underlying subscription is created.
 * An empty list of roles blocks the subscription for everyone.
 *
 * @throws {MutationError} UNAUTHORIZED if there is no user, FORBIDDEN if their role is not allowed
 * or they are not assigned to the division.
 */
export function authorizeSubscription<TArgs extends DivisionArgs, TEvents, TResolve>(
  roles: readonly SubscriptionRole[],
  resolver: SubscriptionResolver<TArgs, TEvents, TResolve>
) {
  const allowedRoles = new Set<string>(roles);

  return {
    ...resolver,
    subscribe: (root: unknown, args: TArgs, context: GraphQLContext): TEvents => {
      if (!context.user) {
        throw new MutationError(MutationErrorCode.UNAUTHORIZED, 'Authentication required');
      }

      if (!allowedRoles.has(context.user.role)) {
        throw new MutationError(
          MutationErrorCode.FORBIDDEN,
          'User role is not allowed to access this subscription'
        );
      }

      if (!context.user.divisions.includes(args.divisionId)) {
        throw new MutationError(
          MutationErrorCode.FORBIDDEN,
          'User is not assigned to the division'
        );
      }

      return resolver.subscribe(root, args);
    }
  };
}
