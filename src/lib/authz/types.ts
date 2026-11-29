export const ORGANIZATION_ROLES = [
  "owner_founder",
  "executive_administrator",
  "department_lead",
  "contributor",
  "viewer_advisor",
] as const;

export type OrganizationRole = (typeof ORGANIZATION_ROLES)[number];
export type PermissionAction =
  | "read"
  | "create"
  | "update"
  | "delete"
  | "archive"
  | "assign"
  | "submit_progress"
  | "administer"
  | "invite_member"
  | "suspend_member"
  | "remove_member"
  | "change_permissions"
  | "approve"
  | "read_audit"
  | "modify_audit"
  | "export"
  | "share";

export type RecordClassification = "ordinary" | "confidential" | "restricted";
export type RecordCategory =
  | "ordinary"
  | "employee_confidential"
  | "financial_confidential"
  | "legal_confidential"
  | "security_incident"
  | "audit_history";

export interface AuthorizationGrant {
  organizationId: string;
  subjectMembershipId: string;
  resourceId: string;
  category: RecordCategory;
  actions: PermissionAction[];
  expiresAt: string;
  revokedAt?: string | null;
  grantorMembershipId: string;
  grantorAuthorityVerified: boolean;
  reason: string;
  independentApproverMembershipId: string;
  securityAuthorityApproved: boolean;
  broadScope: boolean;
  additionalApproverMembershipId?: string;
  requiredReceivingDepartmentIds?: string[];
  approvedReceivingDepartmentIds?: string[];
}

export interface AuthorizationRequest {
  organizationId: string;
  actor: {
    userId: string;
    membershipId: string;
    organizationId: string;
    role: OrganizationRole;
    membershipActive: boolean;
    assignedDepartmentIds?: string[];
    identityVerified: boolean;
  };
  action: PermissionAction;
  resource: {
    id?: string;
    organizationId: string;
    category: RecordCategory;
    classification: RecordClassification;
    departmentId?: string;
    ownerMembershipId?: string;
    assigneeMembershipIds?: string[];
    sharedWithMembershipIds?: string[];
    critical?: boolean;
    bulkExport?: boolean;
  };
  now: Date;
  grant?: AuthorizationGrant;
  delegatedActions?: PermissionAction[];
  delegatedDepartmentIds?: string[];
  organizationWideDelegation?: boolean;
  assignedWorkflowAllowsCreate?: boolean;
  auditReadAuthorized: boolean;
  approval?: {
    requesterUserId: string;
    approverEligible: boolean;
    independentApprovalSatisfied?: boolean;
  };
}

export interface AuthorizationDecision {
  allowed: boolean;
  code:
    | "allowed"
    | "inactive_membership"
    | "tenant_mismatch"
    | "action_denied"
    | "scope_denied"
    | "grant_required"
    | "grant_invalid"
    | "approval_required"
    | "separation_of_duties"
    | "audit_immutable";
  reason: string;
}
