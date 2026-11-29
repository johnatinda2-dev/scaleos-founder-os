import { describe, expect, it } from "vitest";
import { authorize } from "./policy";
import type { AuthorizationRequest } from "./types";

const base = (): AuthorizationRequest => ({
  organizationId: "org-a",
  actor: {
    userId: "user-a",
    membershipId: "member-a",
    organizationId: "org-a",
    role: "owner_founder",
    membershipActive: true,
    identityVerified: true,
  },
  action: "read",
  resource: {
    id: "record-a",
    organizationId: "org-a",
    category: "ordinary",
    classification: "ordinary",
    critical: false,
    bulkExport: false,
  },
  now: new Date("2026-11-29T10:00:00.000Z"),
  auditReadAuthorized: false,
});

describe("Founder OS authorization policy", () => {
  it("denies unverified identity claims", () => {
    const request = base();
    request.actor.identityVerified = false;
    expect(authorize(request).code).toBe("inactive_membership");
  });

  it("denies inactive memberships", () => {
    const request = base();
    request.actor.membershipActive = false;
    expect(authorize(request).code).toBe("inactive_membership");
  });

  it("denies cross-organization resource access", () => {
    const request = base();
    request.resource.organizationId = "org-b";
    expect(authorize(request).code).toBe("tenant_mismatch");
  });

  it("denies permanent deletion to every ordinary role", () => {
    const request = base();
    request.action = "delete";
    expect(authorize(request).code).toBe("action_denied");
  });

  it("denies mutation of historical audit records", () => {
    const request = base();
    request.action = "update";
    request.resource.category = "audit_history";
    expect(authorize(request).code).toBe("audit_immutable");
  });

  it("allows an owner to read ordinary organization records", () => {
    expect(authorize(base()).allowed).toBe(true);
  });

  it("limits department leads to their explicitly assigned departments", () => {
    const request = base();
    request.actor.role = "department_lead";
    request.resource.departmentId = "dept-a";
    expect(authorize(request).code).toBe("scope_denied");
    request.actor.assignedDepartmentIds = ["dept-a"];
    expect(authorize(request).allowed).toBe(true);
    request.resource.departmentId = "dept-b";
    expect(authorize(request).code).toBe("scope_denied");
  });

  it("limits executive access to explicitly delegated actions and scope", () => {
    const request = base();
    request.actor.role = "executive_administrator";
    request.resource.departmentId = "dept-a";
    request.delegatedActions = ["read"];
    expect(authorize(request).code).toBe("scope_denied");
    request.delegatedDepartmentIds = ["dept-a"];
    expect(authorize(request).allowed).toBe(true);
  });

  it("limits a contributor to assigned or shared ordinary records", () => {
    const request = base();
    request.actor.role = "contributor";
    expect(authorize(request).code).toBe("scope_denied");
    request.resource.assigneeMembershipIds = ["member-a"];
    expect(authorize(request).allowed).toBe(true);
  });

  it("requires explicit scoped grants for confidential records", () => {
    const request = base();
    request.resource.classification = "confidential";
    expect(authorize(request).code).toBe("grant_required");
    request.grant = {
      organizationId: "org-a",
      subjectMembershipId: "member-a",
      resourceId: "record-a",
      category: "ordinary",
      actions: ["read"],
      grantorAuthorityVerified: true,
      expiresAt: "2026-11-30T10:00:00.000Z",
      grantorMembershipId: "member-b",
      grantorAuthorityVerified: true,
      reason: "Approved review access",
      independentApproverMembershipId: "member-c",
      securityAuthorityApproved: false,
      broadScope: false,
    };
    expect(authorize(request).allowed).toBe(true);
  });

  it("rejects expired sensitive-data grants", () => {
    const request = base();
    request.resource.classification = "confidential";
    request.grant = {
      organizationId: "org-a",
      subjectMembershipId: "member-a",
      resourceId: "record-a",
      category: "ordinary",
      actions: ["read"],
      grantorAuthorityVerified: true,
      expiresAt: "2026-11-29T09:00:00.000Z",
      grantorMembershipId: "member-b",
      grantorAuthorityVerified: true,
      reason: "Expired review access",
      independentApproverMembershipId: "member-c",
      securityAuthorityApproved: false,
      broadScope: false,
    };
    expect(authorize(request).code).toBe("grant_required");
  });

  it("requires independent restricted-data approval", () => {
    const request = base();
    request.resource.classification = "restricted";
    request.grant = {
      organizationId: "org-a",
      subjectMembershipId: "member-a",
      actions: ["read"],
      expiresAt: "2026-11-30T10:00:00.000Z",
      grantorMembershipId: "member-b",
      grantorAuthorityVerified: true,
      reason: "Restricted review",
      resourceId: "record-a",
      category: "ordinary",
      securityAuthorityApproved: true,
      independentApproverMembershipId: "member-c",
      broadScope: false,
    };
    expect(authorize(request).allowed).toBe(true);
    request.grant.securityAuthorityApproved = false;
    expect(authorize(request).code).toBe("grant_required");
  });

  it("enforces the 30-day confidential grant maximum", () => {
    const request = base();
    request.resource.classification = "confidential";
    request.grant = {
      organizationId: "org-a",
      subjectMembershipId: "member-a",
      resourceId: "record-a",
      category: "ordinary",
      actions: ["read"],
      expiresAt: "2027-01-01T10:00:00.000Z",
      grantorMembershipId: "member-b",
      grantorAuthorityVerified: true,
      reason: "Overlong grant",
      independentApproverMembershipId: "member-c",
      securityAuthorityApproved: false,
      broadScope: false,
    };
    expect(authorize(request).code).toBe("grant_required");
  });

  it("requires two distinct approvers and receiving-department approvals for broad Restricted grants", () => {
    const request = base();
    request.resource.classification = "restricted";
    request.grant = {
      organizationId: "org-a",
      subjectMembershipId: "member-a",
      resourceId: "record-a",
      category: "ordinary",
      actions: ["read"],
      expiresAt: "2026-11-30T10:00:00.000Z",
      grantorMembershipId: "member-b",
      grantorAuthorityVerified: true,
      reason: "Broad Restricted access",
      securityAuthorityApproved: true,
      independentApproverMembershipId: "member-c",
      broadScope: true,
      additionalApproverMembershipId: "member-d",
      requiredReceivingDepartmentIds: ["dept-a", "dept-b"],
      approvedReceivingDepartmentIds: ["dept-a"],
    };
    expect(authorize(request).code).toBe("grant_required");
    request.grant!.approvedReceivingDepartmentIds = ["dept-a", "dept-b"];
    expect(authorize(request).allowed).toBe(true);
  });

  it("fails closed for approval actions until persisted approval workflow exists", () => {
    const request = base();
    request.action = "approve";
    request.approval = { requesterUserId: "user-a", approverEligible: true };
    expect(authorize(request).code).toBe("approval_required");
  });

  it("requires independent approval for bulk exports", () => {
    const request = base();
    request.action = "export";
    request.resource.bulkExport = true;
    expect(authorize(request).code).toBe("approval_required");
    request.approval = { requesterUserId: "user-b", approverEligible: true, independentApprovalSatisfied: true };
    expect(authorize(request).code).toBe("approval_required");
  });

  it("denies audit reads unless separately authorized", () => {
    const request = base();
    request.action = "read_audit";
    request.resource.category = "audit_history";
    expect(authorize(request).code).toBe("action_denied");
    request.auditReadAuthorized = true;
    expect(authorize(request).code).toBe("action_denied");
  });
});
