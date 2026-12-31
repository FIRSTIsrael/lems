import { MutationError, MutationErrorCode } from '@lems/types/api/lems';
import type { Role } from '@lems/types/roles';
import type { GraphQLContext } from '../apollo-server';

// Resolvers declare their own source, args and result types, which the wrappers below preserve.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Resolver = (source: any, args: any, context: any, info: any) => unknown;

/**
 * Checks that there is a user, and that they have one of the given roles.
 *
 * @throws {MutationError} UNAUTHORIZED if there is no user, FORBIDDEN if their role is not allowed.
 */
export function assertUserRole(
  user: GraphQLContext['user'],
  allowedRoles: ReadonlySet<string>
): asserts user is NonNullable<GraphQLContext['user']> {
  if (!user) {
    throw new MutationError(MutationErrorCode.UNAUTHORIZED, 'Authentication required');
  }

  if (!allowedRoles.has(user.role)) {
    throw new MutationError(
      MutationErrorCode.FORBIDDEN,
      'User role is not allowed to access this resource'
    );
  }
}

/**
 * Checks that the user is assigned to the division.
 *
 * @throws {MutationError} FORBIDDEN if they are not.
 */
export function assertUserDivision(
  user: NonNullable<GraphQLContext['user']>,
  divisionId: string | undefined
) {
  if (!divisionId || !user.divisions.includes(divisionId)) {
    throw new MutationError(MutationErrorCode.FORBIDDEN, 'User is not assigned to the division');
  }
}

function wrapResolver<TResolver extends Resolver>(
  resolver: TResolver,
  authorize: (...params: Parameters<Resolver>) => void
): TResolver {
  const authorized: Resolver = (source, args, context, info) => {
    authorize(source, args, context, info);
    return resolver(source, args, context, info);
  };
  return authorized as TResolver;
}

/**
 * Restricts a field to authenticated users with one of the given roles.
 * An empty list of roles blocks the field for everyone.
 *
 * This does not check the division. Use it for fields that are nested under a `Division` field
 * guarded by `authorizeDivisionResolver`.
 */
export function authorizeResolver<TResolver extends Resolver>(
  roles: readonly Role[],
  resolver: TResolver
): TResolver {
  const allowedRoles = new Set<string>(roles);

  return wrapResolver(resolver, (_source, _args, context: GraphQLContext) => {
    assertUserRole(context.user, allowedRoles);
  });
}

/**
 * Restricts a field of the `Division` type to authenticated users with one of the given roles,
 * who are assigned to that division.
 */
export function authorizeDivisionResolver<TResolver extends Resolver>(
  roles: readonly Role[],
  resolver: TResolver
): TResolver {
  const allowedRoles = new Set<string>(roles);

  return wrapResolver(resolver, (division: { id: string }, _args, context: GraphQLContext) => {
    assertUserRole(context.user, allowedRoles);
    assertUserDivision(context.user, division.id);
  });
}

interface MutationArgs {
  divisionId?: string;
  input?: { divisionId?: string };
}

/**
 * Restricts a mutation to authenticated users with one of the given roles, who are assigned to
 * the division in its `divisionId` argument (or `input.divisionId`).
 */
export function authorizeMutation<TResolver extends Resolver>(
  roles: readonly Role[],
  resolver: TResolver
): TResolver {
  const allowedRoles = new Set<string>(roles);

  return wrapResolver(resolver, (_root, args: MutationArgs, context: GraphQLContext) => {
    assertUserRole(context.user, allowedRoles);
    assertUserDivision(context.user, args.divisionId ?? args.input?.divisionId);
  });
}
