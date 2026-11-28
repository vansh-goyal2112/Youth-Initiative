import { describeAdminAudit, withAdminAudit } from "@/services/adminAudit";
import { requireAdminPermission, adminAccessResponse } from "@/services/adminAccess";
import {
  readCosmosDocument, replaceCosmosDocument, deleteCosmosDocument, createCosmosDocument, isCosmosConflict,
  cosmosNow, isCosmosPreconditionFailed,
} from "@/services/cosmosData";

export const runtime = "nodejs";

async function revokeBadge(request) {
  try {
    await requireAdminPermission(request, "badges.manage");
    const body = await request.json().catch(() => null);
    const restore = body?.action === "restore";
    const studentId = typeof body?.studentId === "string" ? body.studentId.trim() : "";
    const badgeId = typeof body?.badgeId === "string" ? body.badgeId.trim() : "";
    const reason = typeof body?.reason === "string" ? body.reason.trim() : "";
    if (!studentId || studentId.length > 128 || !badgeId || badgeId.length > 150 || reason.length < 5 || reason.length > 250) {
      return Response.json({ message: "Student, badge and reason (5–250 characters) are required." }, { status: 400 });
    }
    const student = await readCosmosDocument("students", studentId);
    if (!student) return Response.json({ message: "Student not found." }, { status: 404 });
    describeAdminAudit(request, {
      action: restore ? "badge.restore" : "badge.revoke",
      subject: student.youthId ? "Youth ID " + student.youthId : "Student account",
    });
    const badges = Array.isArray(student.badges) ? student.badges : [];
    const suppressed = Array.isArray(student.suppressedBadgeIds) ? student.suppressedBadgeIds : [];
    if (restore ? !suppressed.includes(badgeId) || badges.includes(badgeId) : !badges.includes(badgeId)) {
      return Response.json({ message: "This badge is no longer available for that action. Refresh and try again." }, { status: 409 });
    }
    const nextBadges = restore ? [...badges, badgeId] : badges.filter(item => item !== badgeId);
    const nextSuppressed = restore ? suppressed.filter(item => item !== badgeId) : [...new Set([...suppressed, badgeId])];
    try {
      await replaceCosmosDocument("students", student, {
        badges: nextBadges,
        badgeCount: nextBadges.length,
        suppressedBadgeIds: nextSuppressed,
        updatedAt: cosmosNow(),
      });
    } catch (error) {
      if (isCosmosPreconditionFailed(error)) return Response.json({ message: "Student badges changed. Refresh and try again." }, { status: 409 });
      throw error;
    }
    if (restore) {
      describeAdminAudit(request, { details: ["Badge restored: " + badgeId, reason] });
      let reviewPending = false;
      try {
        await createCosmosDocument("studentBadges", {
          id: studentId + "_" + badgeId, studentId, badgeId, earnedAt: cosmosNow(),
        });
      } catch (error) {
        if (!isCosmosConflict(error)) {
          reviewPending = true;
          console.error("Badge restored but award history requires review:", error?.message);
        }
      }
      return Response.json({ success: true, reviewPending, badges: nextBadges, suppressedBadgeIds: nextSuppressed,
        message: reviewPending ? "Badge restored on the profile. Award history requires review." : "Badge restored." });
    }
    try {
      const awardId = studentId + "_" + badgeId;
      const award = await readCosmosDocument("studentBadges", awardId).catch(() => null);
      if (award?.name) describeAdminAudit(request, { details: ["Badge removed: " + award.name] });
      await deleteCosmosDocument("studentBadges", awardId);
    } catch (error) {
      console.error("Badge removed but auxiliary records require reconciliation:", studentId, badgeId, error?.message);
      return Response.json({ success: true, reviewPending: true, badges: nextBadges, suppressedBadgeIds: nextSuppressed,
        message: "Badge removed from the student's profile; audit/history requires review." }, { status: 202 });
    }
    return Response.json({ success: true, badges: nextBadges, suppressedBadgeIds: nextSuppressed, message: "Badge removed and suppression recorded. It will not be re-awarded automatically." });
  } catch (error) {
    return adminAccessResponse(error) ||
      Response.json({ message: "Badge could not be removed." }, { status: 500 });
  }
}

export const POST = withAdminAudit(revokeBadge);
