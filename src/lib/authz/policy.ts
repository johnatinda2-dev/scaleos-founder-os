import type {
  AuthorizationDecision,
  AuthorizationGrant,
  AuthorizationRequest,
  OrganizationRole,
  PermissionAction,
} from "./types";

/**
 * Pure policy evaluator only.
 *
 * SECURITY BOUNDARY:
 * This function is not an authentication system and must never receive
 * request-body claims. Its caller must obtain identity, membership, role,
 * department assignments, grants and approvals from trusted server-side
 * persistence. Until that adapter exists, privileged/sensitive paths fail closed.
 */

const deny = (code: AuthorizationDecision["code"], reason: string): AuthorizationDecision => ({
  allowed: false, code, reason,
});
const allow = (reason: string): AuthorizationDecision => ({ allowed: true, code: "allowed", reason });

function grantIsValid(grant: AuthorizationGrant | undefined, request: AuthorizationRequest): boolean {
  if (!grant) return false;
  if (!request.actor.identityVerified || !grant.grantorAuthorityVerified) return false;
  if (grant.organizationId !== request.organizationId ||
      grant.subjectMembershipId !== request.actor.membershipId) return false;
  if (!grant.resourceId || !request.resource.id || grant.resourceId !== request.resource.id) return false;
  if (!grant.category || grant.category !== request.resource.category) return false;
  if (grant.revokedAt) return false;
  if (!grant.reason.trim() || !grant.grantorMembershipId ||
      grant.grantorMembershipId === request.actor.membershipId) return false;
  if (!grant.actions.includes(request.action)) return false;

  const now = request.now.getTime();
  const expiry = Date.parse(grant.expiresAt);
  if (!Number.isFinite(now) || !Number.isFinite(expiry) || expiry <= now) return false;
  const maximumDurationMs = request.resource.classification === "restricted"
    ? 24 * 60 * 60 * 1000 : 30 * 24 * 60 * 60 * 1000;
  if (expiry - now > maximumDurationMs) return false;

  if (request.resource.classification === "restricted") {
    if (!grant.securityAuthorityApproved || !grant.independentApproverMembershipId) return false;
    if (grant.independentApproverMembershipId === grant.grantorMembershipId ||
        grant.independentApproverMembershipId === request.actor.membershipId) return false;
    if (grant.broadScope) {
      const second = grant.additionalApproverMembershipId;
      if (!second || second === grant.independentApproverMembershipId ||
          second === grant.grantorMembershipId || second === request.actor.membershipId) return false;
      const required = grant.requiredReceivingDepartmentIds ?? [];
      const approved = grant.approvedReceivingDepartmentIds ?? [];
      if (required.length === 0 || required.some((id) => !approved.includes(id))) return false;
    }
  }
  return true;
}

function hasDelegationScope(action: PermissionAction, request: AuthorizationRequest): boolean {
  return request.delegatedActions?.includes(action) === true &&
    (request.organizationWideDelegation === true ||
      Boolean(request.resource.departmentId && request.delegatedDepartmentIds?.includes(request.resource.departmentId)));
}

function inOrdinaryScope(request: AuthorizationRequest): boolean {
  const { actor, resource } = request;
  switch (actor.role) {
    case "owner_founder": return true;
    case "executive_administrator": return hasDelegationScope(request.action, request);
    case "department_lead":
      return Boolean(resource.departmentId && actor.assignedDepartmentIds?.includes(resource.departmentId));
    case "contributor":
      return resource.ownerMembershipId === actor.membershipId ||
        resource.assigneeMembershipIds?.includes(actor.membershipId) === true ||
        resource.sharedWithMembershipIds?.includes(actor.membershipId) === true;
    case "viewer_advisor":
      return resource.sharedWithMembershipIds?.includes(actor.membershipId) === true;
  }
}

function roleAllowsAction(role: OrganizationRole, action: PermissionAction, request: AuthorizationRequest): boolean {
  switch (action) {
    case "read": return true;
    case "create":
      if (role === "owner_founder") return true;
      if (role === "executive_administrator") return hasDelegationScope(action, request);
      if (role === "department_lead") return Boolean(request.resource.departmentId &&
        request.actor.assignedDepartmentIds?.includes(request.resource.departmentId));
      if (role === "contributor") return request.assignedWorkflowAllowsCreate === true;
      return false;
    case "update":
      if (role === "owner_founder") return true;
      if (role === "executive_administrator") return hasDelegationScope(action, request);
      if (role === "department_lead") return Boolean(request.resource.departmentId &&
        request.actor.assignedDepartmentIds?.includes(request.resource.departmentId));
      if (role === "contributor") return request.resource.ownerMembershipId === request.actor.membershipId ||
        request.resource.assigneeMembershipIds?.includes(request.actor.membershipId) === true;
      return false;
    case "archive":
    case "assign":
      if (role === "owner_founder") return true;
      if (role === "executive_administrator") return hasDelegationScope(action, request);
      return role === "department_lead" && Boolean(request.resource.departmentId &&
        request.actor.assignedDepartmentIds?.includes(request.resource.departmentId));
    case "submit_progress": return role !== "viewer_advisor";
    case "administer":
    case "invite_member":
    case "suspend_member":
    case "remove_member":
    case "change_permissions":
    case "share":
      return role === "owner_founder" ||
        (role === "executive_administrator" && hasDelegationScope(action, request));
    // Approval execution must be performed by the persisted approval service,
    // not by this caller-claim-based policy evaluator.
    case "approve":
    case "read_audit":
    case "delete":
    case "modify_audit":
      return false;
    case "export":
      return role === "owner_founder" ||
        (role === "executive_administrator" && hasDelegationScope(action, request));
  }
}

export function authorize(request: AuthorizationRequest): AuthorizationDecision {
  if (!request.actor.identityVerified) {
    return deny("inactive_membership", "Trusted server-side identity and active membership verification are required.");
  }
  if (!request.actor.membershipActive) {
    return deny("inactive_membership", "An active organization membership is required.");
  }
  if (request.actor.organizationId !== request.organizationId ||
      request.resource.organizationId !== request.organizationId) {
    return deny("tenant_mismatch", "Actor, active workspace and resource must belong to the same organization.");
  }
  if (request.resource.category === "audit_history" || request.action === "read_audit") {
    return deny("action_denied", "Audit access remains disabled until a persisted, separately authorized audit-read service exists.");
  }
  if (request.action === "modify_audit" ||
      (request.resource.category === "audit_history" &&
       ["update", "delete", "archive"].includes(request.action))) {
    return deny("audit_immutable", "Historical audit records cannot be modified or deleted by application roles.");
  }
  if (request.action === "delete") {
    return deny("action_denied", "Permanent deletion is not an ordinary role permission.");
  }
  if (request.action === "approve") {
    return deny("approval_required", "Approval decisions must be verified and committed by the persisted approval workflow.");
  }

  if (!roleAllowsAction(request.actor.role, request.action, request)) {
    return deny("action_denied", "The actor's role does not permit this action.");
  }

  const sensitive = request.resource.classification !== "ordinary" ||
    request.resource.category !== "ordinary";
  if (sensitive && !grantIsValid(request.grant, request)) {
    return deny("grant_required", "Sensitive records require a verified, resource-specific, current authorization grant.");
  }
  if (!sensitive && !inOrdinaryScope(request)) {
    return deny("scope_denied", "The record is outside the actor's organization role scope.");
  }

  // Approval-backed high-impact actions remain disabled until the approval
  // service supplies persisted decisions rather than booleans from a caller.
  if (request.resource.critical && ["archive", "administer"].includes(request.action)) {
    return deny("approval_required", "Critical operations require the persisted independent-approval service.");
  }
  if (request.action === "export" && request.resource.bulkExport) {
    return deny("approval_required", "Bulk exports require the persisted independent-approval service.");
  }

  return allow("The action satisfies the verified-identity, tenant, role, scope and applicable grant policy.");
}
