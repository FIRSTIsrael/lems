import type { Role } from '@lems/types/roles';
import type { GraphQLContext } from '../../apollo-server';
import { assertUserDivision, assertUserRole } from '../authorize-resolver';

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
  roles: readonly Role[],
  resolver: SubscriptionResolver<TArgs, TEvents, TResolve>
) {
  const allowedRoles = new Set<string>(roles);

  return {
    ...resolver,
    subscribe: (root: unknown, args: TArgs, context: GraphQLContext): TEvents => {
      assertUserRole(context.user, allowedRoles);
      assertUserDivision(context.user, args.divisionId);

      return resolver.subscribe(root, args);
    }
  };
}
