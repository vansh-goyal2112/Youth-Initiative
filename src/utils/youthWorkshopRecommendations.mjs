import { experienceSchools, legacyTagMatches, schoolInterestIds } from "./schoolInterests.mjs";
import { matchesStudentGrade } from "./workshopGrades.mjs";
import { normalizeWorkshopTags } from "./workshopCatalogueFields.mjs";
import { isRegistrationClosed } from "./workshopAvailability.mjs";

export function recommendYouthWorkshops({workshops=[],registrations=[],student={},limit=6,includeUpcoming=false}) {
  student = student || {};
  const joined=new Set(registrations.filter(r=>r.status!=="cancelled" && !(includeUpcoming && r.status==="upcoming")).map(r=>r.workshopId));
  const history=registrations.filter(r=>r.status==="completed").map(r=>r.workshopSnapshot||r.workshop).filter(Boolean);
  const interests=(student.interests||[]).map(i=>String(i).toLowerCase());
  const mode=String(student.learningMode||"").toLowerCase();
  const areas=new Set(history.map(w=>String(w.category||"").toLowerCase()).filter(Boolean));
  const now=Date.now();
  const ranked = workshops.filter(w=>{
    if(w.status!=="active"||isRegistrationClosed(w)||joined.has(w.id)||!matchesStudentGrade(w,student.schoolGrade))return false;
    if(w.endDate && new Date(w.endDate+"T23:59:59").getTime()<now)return false;
    return true;
  }).map(w=>{
    const searchable=[w.title,w.category,w.programArea,w.description].filter(Boolean).join(" ").toLowerCase();
    const tags = normalizeWorkshopTags(w.interestTags).map(tag => tag.toLowerCase());
    const schools = experienceSchools(w).map(label => label.toLowerCase());
    const matched = interests.filter(interest => schoolInterestIds.includes(interest)
      ? schools.includes(interest)
      : tags.length ? legacyTagMatches(interest, w, tags, schools) : searchable.includes(interest));
    const category=String(w.category||"").toLowerCase();
    const categoryMatch=areas.has(category);
    const modeMatch=mode==="both"||!mode||w.learningMode==="both"||w.learningMode===mode;
    const days=w.startDate?Math.ceil((new Date(w.startDate+"T12:00:00").getTime()-now)/86400000):null;
    const upcoming=days!==null&&days>=0&&days<=14;
    const score=matched.length*35+(categoryMatch?25:0)+(modeMatch?15:0)+(upcoming?10:0);
    const reasons = matched.map(interest => "Matches your interest: " + interest);
    if(categoryMatch)reasons.push("Builds on experiences you've completed");
    if (modeMatch && mode === "online") reasons.push("Offers online learning.");
    if(upcoming)reasons.push("Starting soon");
    return {...w,matchedInterests:matched,recommendationScore:score,recommendationReasons:reasons.slice(0, 3)};
  }).sort((a,b)=>Number(b.matchedInterests.length > 0)-Number(a.matchedInterests.length > 0)||b.recommendationScore-a.recommendationScore||String(a.title).localeCompare(String(b.title)));
  const selected = [];
  const covered = new Set();
  for (const candidate of ranked) {
    if (selected.length >= limit) break;
    if (!candidate.matchedInterests.some(interest => !covered.has(interest))) continue;
    selected.push(candidate);
    candidate.matchedInterests.forEach(interest => covered.add(interest));
  }
  return [...selected, ...ranked.filter(candidate => !selected.includes(candidate))].slice(0, limit);
}
