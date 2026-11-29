import type {
  AuthorizationDecision,
  AuthorizationGrant,
  AuthorizationRequest,
  OrganizationRole,
  PermissionAction,
} from "./types";

const deny = (code: AuthorizationDecision["code"], reason: string): AuthorizationDecision => ({
  allowed: false,
  code,
  reason,
});

const allow = (reason: string): AuthorizationDecision => ({
  allowed: true,
  code: "allowed",
  reason,
});

function grantIsValid(
  grant: AuthorizationGrant | undefined,
  request: AuthorizationRequest,
): boolean {
  if (!grant) return false;
  if (grant.organizationId !== request.organizationId) return false;
  if (grant.subjectMembershipId !== request.actor.membershipId) return false;
  if (grant.revokedAt) return false;
  const expiry = new Date(grant.expiresAt).getTime();
  if (!Number.isFinite(expiry) || expiry <= request.now.getTime()) return false;
  const maximumDurationMs = request.resource.classification === "restricted"
    ? 24 * 60 * 60 * 1000
    : 30 * 24 * 60 * 60 * 1000;
  if (expiry - request.now.getTime() > maximumDurationMs) return false;
  if (!grant.reason.trim() || !grant.grantorMembershipId) return false;
  if (!grant.actions.includes(request.action)) return false;
  if (grant.resourceId && grant.resourceId !== request.resource.id) return false;
  if (grant.category && grant.category !== request.resource.category) return false;

  if (
    request.resource.classification === "restricted" &&
    (!grant.securityAuthorityApproved ||
      !grant.independentApproverMembershipId ||
      grant.independentApproverMembershipId === grant.grantorMembershipId ||
      grant.independentApproverMembershipId === request.actor.membershipId)
  ) return false;

  if (request.resource.classification === "restricted" && grant.broadScope) {
    const secondApprover = grant.additionalApproverMembershipId;
    if (!secondApprover || secondApprover === grant.independentApproverMembershipId ||
        secondApprover === grant.grantorMembershipId || secondApprover === request.actor.membershipId) return false;
    const required = grant.requiredReceivingDepartmentIds ?? [];
    const approved = grant.approvedReceivingDepartmentIds ?? [];
    if (required.some((departmentId) => !approved.includes(departmentId))) return false;
  }

  return true;
}

function isInOrdinaryScope(request: AuthorizationRequest): boolean {
  const { actor, resource } = request;
  switch (actor.role) {
    case "owner_founder":
      return true;
    case "executive_administrator":
      return request.delegatedActions?.includes(request.action) === true &&
        (request.organizationWideDelegation === true ||
          Boolean(resource.departmentId && request.delegatedDepartmentIds?.includes(resource.departmentId)));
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

function hasDelegationScope(action: PermissionAction, request: AuthorizationRequest): boolean {
  return request.delegatedActions?.includes(action) === true &&
    (request.organizationWideDelegation === true ||
      Boolean(request.resource.departmentId && request.delegatedDepartmentIds?.includes(request.resource.departmentId)));
}

function roleAllowsAction(role: OrganizationRole, action: PermissionAction, request: AuthorizationRequest): boolean {
  switch (action) {
    case "read":
      return true;
    case "create":
      if (role === "owner_founder") return true;
      if (role === "executive_administrator") return request.delegatedActions?.includes(action) === true &&
        (request.organizationWideDelegation === true || Boolean(request.resource.departmentId && request.delegatedDepartmentIds?.includes(request.resource.departmentId)));
      if (role === "department_lead") return Boolean(request.resource.departmentId && request.actor.assignedDepartmentIds?.includes(request.resource.departmentId));
      if (role === "contributor") return request.assignedWorkflowAllowsCreate === true;
      return false;
    case "update":
      if (role === "owner_founder") return true;
      if (role === "executive_administrator") return request.delegatedActions?.includes(action) === true &&
        (request.organizationWideDelegation === true || Boolean(request.resource.departmentId && request.delegatedDepartmentIds?.includes(request.resource.departmentId)));
      if (role === "department_lead") return Boolean(request.resource.departmentId && request.actor.assignedDepartmentIds?.includes(request.resource.departmentId));
      if (role === "contributor") return request.resource.ownerMembershipId === request.actor.membershipId ||
        request.resource.assigneeMembershipIds?.includes(request.actor.membershipId) === true;
      return false;
    case "archive":
      
      if (role === "owner_founder") return true;
      if (role === "executive_administrator") return hasDelegationScope(action, request);
      return role === "department_lead" && Boolean(request.resource.departmentId && request.actor.assignedDepartmentIds?.includes(request.resource.departmentId));
    case "assign":
      if (role === "owner_founder") return true;
      if (role === "executive_administrator") return hasDelegationScope(action, request);
      return role === "department_lead" && Boolean(request.resource.departmentId && request.actor.assignedDepartmentIds?.includes(request.resource.departmentId));
    case "submit_progress":
      return role !== "viewer_advisor";
    case "administer":
    case "invite_member":
    case "suspend_member":
    case "remove_member":
    case "change_permissions":
    case "share":
      if (role === "owner_founder") return true;
      return role === "executive_administrator" && hasDelegationScope(action, request);
    case "approve":
      return role === "owner_founder" ||
        (role === "executive_administrator" && hasDelegationScope(action, request)) ||
        (role === "department_lead" && request.delegatedActions?.includes(action) === true && Boolean(request.resource.departmentId && request.actor.assignedDepartmentIds?.includes(request.resource.departmentId)));
    case "read_audit":
      return request.auditReadAuthorized === true &&
        (role === "owner_founder" || role === "executive_administrator" || role === "department_lead");
    case "export":
      return (role === "owner_founder" || role === "executive_administrator") &&
        (role === "owner_founder" || hasDelegationScope(action, request));
    case "delete":
    case "modify_audit":
      return false;
  }
}

export function authorize(request: AuthorizationRequest): AuthorizationDecision {
  if (!request.actor.membershipActive) {
    return deny("inactive_membership", "An active organization membership is required.");
  }
  if (
    request.actor.organizationId !== request.organizationId ||
    request.resource.organizationId !== request.organizationId
  ) {
    return deny("tenant_mismatch", "Actor, active workspace and resource must belong to the same organization.");
  }

  if (request.action === "modify_audit" || request.resource.category === "audit_history" &&
      (request.action === "update" || request.action === "delete" || request.action === "archive")) {
    return deny("audit_immutable", "Historical audit records cannot be modified or deleted by application roles.");
  }
  if (request.resource.category === "audit_history" && request.action !== "read_audit") {
    return deny("action_denied", "Audit history is available only through its separately authorized read-only path.");
  }
  if (request.action === "delete") {
    return deny("action_denied", "Permanent deletion is not an ordinary role permission.");
  }

  if (request.action === "approve") {
    if (!request.approval?.approverEligible) {
      return deny("approval_required", "An explicitly designated, eligible approver is required.");
    }
    if (request.approval.requesterUserId === request.actor.userId) {
      return deny("separation_of_duties", "A requester cannot approve their own approval-required action.");
    }
  }

  if (!roleAllowsAction(request.actor.role, request.action, request)) {
    return deny("action_denied", "The actor's role does not permit this action.");
  }

  if (request.action === "read_audit" && request.resource.category !== "audit_history") {
    return deny("scope_denied", "Audit-read permission applies only to audit history.");
  }

  if (request.action === "read_audit") {
    return allow("Audit history is read-only and separately authorized.");
  }

  const sensitive = request.resource.classification !== "ordinary" ||
    (request.resource.category !== "ordinary" && request.resource.category !== "audit_history");

  if (sensitive) {
    if (!grantIsValid(request.grant, request)) {
      return deny("grant_required", "Sensitive records require a current, scoped, revocable authorization grant.");
    }
  } else if (!isInOrdinaryScope(request)) {
    return deny("scope_denied", "The record is outside the actor's organization role scope.");
  }

  if (request.resource.critical && (request.action === "archive" || request.action === "administer") &&
      !request.approval?.independentApprovalSatisfied) {
    return deny("approval_required", "This critical operation requires independent approval.");
  }

  if (request.action === "export" && request.resource.bulkExport &&
      !request.approval?.independentApprovalSatisfied) {
    return deny("approval_required", "Bulk exports require independent approval.");
  }

  return allow("The action satisfies the organization, role, scope and applicable grant requirements.");
}
