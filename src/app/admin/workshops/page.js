"use client";

import { useEffect, useMemo, useState } from "react";

import {
  Edit3,
  FileSpreadsheet,
  LoaderCircle,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
  BookOpen,
  CheckCircle2,
  CalendarDays,
  Copy,
  Layers3,
  RefreshCw,
} from "lucide-react";

import * as XLSX from "xlsx";

import { adminFetch } from "@/services/adminApi";
import { getConfiguredWorkshopXp } from "@/utils/workshopXpDisplay.mjs";
import WorkshopDuplicates from "@/components/admin/WorkshopDuplicates";
import WorkshopSessionsPanel from "@/components/admin/WorkshopSessionsPanel";
import MediaUploader from "@/components/admin/MediaUploader";
import { getWorkshopGradeBounds } from "@/utils/workshopGrades.mjs";
import { normalizeWorkshopOption, normalizeWorkshopTags, workshopCategories, workshopInterests, workshopProgramAreas } from "@/utils/workshopCatalogueFields.mjs";

import { experienceSchools } from "@/utils/schoolInterests.mjs";

const gradeOptions = Array.from({ length: 13 }, (_, grade) => grade);

function workshopFormFields(workshop) {
  const bounds = getWorkshopGradeBounds(workshop);
  return {
    programArea: normalizeWorkshopOption(workshop.programArea, workshopProgramAreas),
    category: normalizeWorkshopOption(workshop.category, workshopCategories) || "General",
    minGrade: bounds?.minGrade ?? "",
    maxGrade: bounds?.maxGrade ?? "",
    interestTags: normalizeWorkshopTags(workshop.interestTags),
  };
}

function WorkshopSelect({ label, name, value, options, onChange, required = true }) {
  return (
    <label className="admin-form-field">
      <span>{label}</span>
      <select name={name} value={value} onChange={onChange} required={required}>
        <option value="">Select {label.toLowerCase()}</option>
        {options.map(option => (
          <option value={option} key={option}>
            {typeof option === "number" ? (option === 0 ? "Kindergarten" : `Grade ${option}`) : option}
          </option>
        ))}
      </select>
    </label>
  );
}

function excelDate(value) {
  if (value === null || value === undefined || value === "") return "";
  if (typeof value === "number") {
    const parsed = XLSX.SSF.parse_date_code(value);
    if (!parsed) return "";
    return [parsed.y, String(parsed.m).padStart(2, "0"), String(parsed.d).padStart(2, "0")].join("-");
  }
  const text = String(value).trim();
  const iso = text.match(/^(\d{4}-\d{2}-\d{2})/);
  if (iso) return iso[1];
  const parsed = new Date(text);
  if (Number.isNaN(parsed.getTime())) return "";
  return [parsed.getFullYear(), String(parsed.getMonth() + 1).padStart(2, "0"), String(parsed.getDate()).padStart(2, "0")].join("-");
}

const emptyWorkshop = {
  title: "",
  programArea: "",
  category: "General",
  minGrade: "",
  maxGrade: "",
  interestTags: [],
  description: "",
  informationUrl: "",
  registrationUrl:
    "https://saitdigitalyouth.campbrainregistration.com/",
  learningMode: "in-person",
  startDate: "",
  endDate: "",
  time: "",
  location: "",
  capacity: "",
  xpReward: "",
  status: "active",
};

export default function AdminWorkshopsPage() {
  const [workshops, setWorkshops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [importing, setImporting] =
    useState(false);
  const [importMode, setImportMode] = useState("add");
  const [offeringYear, setOfferingYear] = useState(String(new Date().getFullYear()));

  const [searchText, setSearchText] =
    useState("");

  const [statusFilter, setStatusFilter] =
    useState("all");

  const [programFilter, setProgramFilter] =
    useState("all");

  const [showForm, setShowForm] =
    useState(false);

  const [createArtwork, setCreateArtwork] = useState(null);
  const [editingWorkshop, setEditingWorkshop] =
    useState(null);
  const [duplicatingWorkshop, setDuplicatingWorkshop] = useState(false);
  const [sessionWorkshop, setSessionWorkshop] = useState(null);

  const [formData, setFormData] =
    useState(emptyWorkshop);

  const [message, setMessage] = useState("");

  const [errorMessage, setErrorMessage] =
    useState("");

  useEffect(() => {
    loadWorkshops();
  }, []);

  async function handleAssignXp() {
    try {
      setSaving(true);
      setErrorMessage("");
      setMessage("");
      const previewResponse = await adminFetch("/api/admin/workshops/auto-xp", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ preview: true }),
      });
      const preview = await previewResponse.json();
      if (!previewResponse.ok) throw new Error(preview.message || "Could not preview XP updates.");
      if (!preview.eligibleCount) {
        setMessage("All experiences already have XP assigned or were edited by staff.");
        return;
      }
      if (!window.confirm(`Assign varied XP to ${preview.eligibleCount} older experiences with default 100 XP? This changes FUTURE attendance awards only; previously earned XP is not modified.`)) return;
      const response = await adminFetch("/api/admin/workshops/auto-xp", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ preview: false }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "XP assignment failed.");
      setMessage(`Automatically assigned XP to ${result.updatedCount} workshops. ${result.skippedCount} were skipped.`);
      await loadWorkshops();
    } catch (error) {
      setErrorMessage(error.message || "Could not assign experience XP.");
    } finally {
      setSaving(false);
    }
  }

  async function loadWorkshops() {
    try {
      setLoading(true);
      setErrorMessage("");

      const response = await adminFetch(
        "/api/admin/workshops"
      );

      const responseData = await response.json();

      if (!response.ok) {
        throw new Error(responseData.message);
      }

      setWorkshops(responseData.workshops);
    } catch (error) {
      setErrorMessage(
        error.message ||
          "Experiences could not be loaded."
      );
    } finally {
      setLoading(false);
    }
  }

  const programAreas = useMemo(() => {
    return [
      ...new Set(
        workshops
          .map(
            (workshop) =>
              workshop.programArea
          )
          .filter(Boolean)
      ),
    ].sort();
  }, [workshops]);

  const [reviewTagsOnly, setReviewTagsOnly] = useState(false);
  const needsTags = useMemo(() => new Set(workshops.filter(workshop =>
    experienceSchools(workshop).length === 0).map(workshop => workshop.id)), [workshops]);

  const filteredWorkshops = useMemo(() => {
    return workshops.filter((workshop) => {
      const searchValue =
        searchText.trim().toLowerCase();

      const matchesSearch =
        !searchValue ||
        workshop.title
          ?.toLowerCase()
          .includes(searchValue) ||
        workshop.programArea
          ?.toLowerCase()
          .includes(searchValue) ||
        workshop.grade
          ?.toLowerCase()
          .includes(searchValue);

      const matchesStatus =
        statusFilter === "all" ||
        workshop.status === statusFilter;

      const matchesProgram =
        programFilter === "all" ||
        workshop.programArea === programFilter;

      return (
        matchesSearch &&
        matchesStatus && (!reviewTagsOnly || needsTags.has(workshop.id)) &&
        matchesProgram
      );
    });
  }, [
    workshops,
    searchText,
    statusFilter,
    programFilter, reviewTagsOnly, needsTags,
  ]);

  function openCreateForm() {
    setDuplicatingWorkshop(false);
    setCreateArtwork(null);
    setEditingWorkshop(null);
    setFormData(emptyWorkshop);
    setShowForm(true);
    setErrorMessage("");
  }

  function openEditForm(workshop) {
    setDuplicatingWorkshop(false);
    setEditingWorkshop(workshop);

    setFormData({
      title: workshop.title || "",

      ...workshopFormFields(workshop),

      description:
        workshop.description || "",

      informationUrl:
        workshop.informationUrl || "",

      registrationUrl:
        workshop.registrationUrl ||
        "https://saitdigitalyouth.campbrainregistration.com/",

      learningMode:
        workshop.learningMode || "in-person",

      startDate:
        workshop.startDate || "",

      endDate:
        workshop.endDate || "",

      time:
        workshop.time || "",

      location:
        workshop.location || "",

      capacity:
        workshop.capacity ?? "",

      xpReward:
        getConfiguredWorkshopXp(workshop) ?? "",

      status:
        workshop.status || "active",
    });

    setShowForm(true);
    setErrorMessage("");
  }

  // A new workshop must have its own ID, sessions and student history.
  // Copy details into the normal create form, but do not copy stale dates or registrations.
  function openDuplicateForm(workshop) {
    setCreateArtwork(null);
    setEditingWorkshop(null);
    setDuplicatingWorkshop(true);
    setFormData({
      ...emptyWorkshop,
      title: (workshop.title || "Experience") + " (Copy)",
      ...workshopFormFields(workshop),
      description: workshop.description || "",
      informationUrl: workshop.informationUrl || "",
      learningMode: workshop.learningMode || "in-person",
      xpReward: getConfiguredWorkshopXp(workshop) ?? "",
      status: "inactive",
    });
    setShowForm(true);
    setErrorMessage("");
  }

  function handleInputChange(event) {
    const { name, value } = event.target;

    setFormData((currentData) => ({
      ...currentData,
      [name]: value,
    }));
  }

  async function handleSaveWorkshop(event) {
    event.preventDefault();

    try {
      setSaving(true);
      setMessage("");
      setErrorMessage("");

      if (createArtwork && (createArtwork.size <= 0 || createArtwork.size > 5 * 1024 * 1024 ||
          !["image/png", "image/jpeg", "image/webp"].includes(createArtwork.type))) {
        throw new Error("Select a PNG, JPG or WebP image up to 5 MB.");
      }

      const response = await adminFetch(
        "/api/admin/workshops",
        {
          method:
            editingWorkshop
              ? "PUT"
              : "POST",

          headers: {
            "Content-Type":
              "application/json",
          },

          body: JSON.stringify({
            ...formData,
            minGrade: formData.minGrade === "" ? null : Number(formData.minGrade),
            maxGrade: formData.maxGrade === "" ? null : Number(formData.maxGrade),
            id: editingWorkshop?.id,
          }),
        }
      );

      const responseData =
        await response.json();

      if (!response.ok) {
        throw new Error(
          responseData.message
        );
      }

      if (createArtwork && !editingWorkshop) {
        const upload = new FormData();
        upload.set("kind", "workshop");
        upload.set("recordId", responseData.workshopId);
        upload.set("file", createArtwork);
        try {
          const uploaded = await adminFetch("/api/admin/media/upload", { method: "POST", body: upload });
          const result = await uploaded.json();
          if (!uploaded.ok || !result.success) throw new Error(result.message || "Artwork upload failed.");
        } catch (error) {
          setEditingWorkshop({ id: responseData.workshopId });
          setCreateArtwork(null);
          await loadWorkshops();
          setErrorMessage(`Experience saved. ${error.message} Select an image in the editor to retry.`);
          return;
        }
      }
      setCreateArtwork(null);
      setMessage(responseData.message);
      setShowForm(false);

      await loadWorkshops();
    } catch (error) {
      setErrorMessage(
        error.message ||
          "Experience could not be saved."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteWorkshop(
    workshop
  ) {
    const confirmed = window.confirm(
      `Delete "${workshop.title}"?`
    );

    if (!confirmed) {
      return;
    }

    try {
      setErrorMessage("");
      setMessage("");

      const response = await adminFetch(
        "/api/admin/workshops",
        {
          method: "DELETE",

          headers: {
            "Content-Type":
              "application/json",
          },

          body: JSON.stringify({
            id: workshop.id,
          }),
        }
      );

      const responseData =
        await response.json();

      if (!response.ok) {
        throw new Error(
          responseData.message
        );
      }

      setMessage(responseData.message);

      await loadWorkshops();
    } catch (error) {
      setErrorMessage(
        error.message ||
          "Experience could not be deleted."
      );
    }
  }

  async function handleAssignImages() {
    try {
      setSaving(true); setMessage(""); setErrorMessage("");
      const response = await adminFetch("/api/admin/workshops/assign-images", { method: "POST" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Image assignment failed.");
      setMessage(`Images assigned: ${result.assigned}. Waiting for new artwork: ${result.needsImage}. Already assigned: ${result.unchanged}.`);
      await loadWorkshops();
    } catch (error) {
      setErrorMessage(error.message || "Image assignment failed.");
    } finally { setSaving(false); }
  }

  async function handleExcelImport(event) {
    const selectedFile =
      event.target.files?.[0];

    if (!selectedFile) {
      return;
    }

    try {
      setImporting(true);
      setErrorMessage("");
      setMessage("");

      const fileBuffer =
        await selectedFile.arrayBuffer();

      const workbook =
        XLSX.read(fileBuffer, {
          type: "array",
        });

      const firstSheetName =
        workbook.SheetNames[0];

      const worksheet =
        workbook.Sheets[
          firstSheetName
        ];

      const excelRows =
        XLSX.utils.sheet_to_json(
          worksheet,
          {
            defval: "",
          }
        );

      const workshopsToImport =
        excelRows.map((row) => ({
          offeringYear: String(row["Offering Year"] || row["Year"] || offeringYear).trim(),
          startDate: excelDate(row["Start Date"]),
          endDate: excelDate(row["End Date"]),
          time: row["Time"] || "",
          programArea:
            String(row["Program Area"] || "").trim(),

          title:
            String(row["Course Name"] || "").trim(),

          grade:
            String(row["Grade"] || "").trim(),

          description:
            String(row["Course Description"] || "").trim(),

          informationUrl:
            String(row["Link"] || "").trim(),
          // A staff-specified XP value takes precedence over the legacy
          // 100-XP default. Leave it absent to retain existing settings.
          xpReward: row["XP Reward"] !== "" && row["XP Reward"] != null
            ? row["XP Reward"]
            : row["XP"] !== "" && row["XP"] != null
              ? row["XP"]
              : null,
        }));

      const response = await adminFetch(
        "/api/admin/workshops/import",
        {
          method: "POST",

          headers: {
            "Content-Type":
              "application/json",
          },

          body: JSON.stringify({
            workshops:
              workshopsToImport,
            mode: importMode,
            preview: importMode === "replace",
          }),
        }
      );

      const responseData =
        await response.json();

      if (!response.ok) {
        throw new Error(
          responseData.message
        );
      }

      if (importMode === "replace" && responseData.preview) {
        const removing = responseData.discontinue || [];
        const proceed = window.confirm(
          `Replace current catalogue with ${responseData.incoming} spreadsheet experiences? ${removing.length} existing experiences will be permanently removed from the catalogue. Completed student achievements remain. This action cannot be undone.`
        );
        if (!proceed) {
          setMessage("Catalogue replacement cancelled; no changes made.");
          return;
        }
        const confirmResponse = await adminFetch("/api/admin/workshops/import", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-catalogue-replace-confirm": "REPLACE CATALOGUE",
          },
          body: JSON.stringify({
            workshops: workshopsToImport,
            mode: "replace",
            preview: false,
            previewToken: responseData.planToken,
          }),
        });
        const confirmed = await confirmResponse.json();
        if (!confirmResponse.ok) throw new Error(confirmed.message || "Replacement was incomplete. Check the catalogue.");
        setMessage(confirmed.message);
        await loadWorkshops();
        return;
      }
      setMessage(
        responseData.preview
          ? `Replacement preview: ${responseData.incoming} incoming; ${responseData.discontinue?.length || 0} current experiences would be discontinued. No changes applied. Full replacement is blocked until history-safe execution is verified.`
          : responseData.message
      );

      await loadWorkshops();
    } catch (error) {
      setErrorMessage(
        error.message ||
          "Excel file could not be imported."
      );
    } finally {
      setImporting(false);
      event.target.value = "";
    }
  }

  return (
    <main className="admin-workshops-page">
      <div className="admin-workshops-intro">
        <div><p className="admin-section-eyebrow"><BookOpen size={16}/> PROGRAM OPERATIONS</p><h1>Experience studio<span>.</span></h1>
          <p>Build inspiring learning experiences. Plan, publish and manage every experience from one workspace.</p></div>
        <div className="admin-workshop-actions">
          <button type="button" className="admin-team-refresh" onClick={handleAssignXp} disabled={saving || importing || loading}>Auto-assign existing XP</button>
          <button type="button" className="admin-team-refresh" onClick={handleAssignImages} disabled={saving || importing}><Layers3 size={17}/> Assign artwork</button>
          <button type="button" className="admin-team-refresh" onClick={loadWorkshops} disabled={loading}><RefreshCw size={17} className={loading?"animate-spin":""}/> Refresh</button>
          <input aria-label="Experience offering year" type="number" min="2000" max="2100" value={offeringYear} onChange={event => setOfferingYear(event.target.value)} style={{width: 100}} title="Year associated with imported experience offerings" />
          <select aria-label="Excel import mode" value={importMode} onChange={event => setImportMode(event.target.value)} disabled={importing}>
            <option value="add">Add/update spreadsheet</option>
            <option value="replace">Preview catalogue replacement</option>
          </select>
          <label className="admin-import-button">{importing ? <LoaderCircle size={19} className="button-spinner"/> : <Upload size={19}/>}
            {importing ? "Importing…" : "Import Excel"}
            <input type="file" accept=".xlsx,.xls" disabled={importing} onChange={handleExcelImport}/>
          </label>
          <button type="button" className="admin-create-button" onClick={openCreateForm}><Plus size={19}/> Create experience</button>
        </div>
      </div>
      <div className="admin-workshops-stats">
        <div><span className="blue"><Layers3 size={22}/></span><div><strong>{workshops.length}</strong><small>Total experiences</small></div></div>
        <div><span className="green"><CheckCircle2 size={22}/></span><div><strong>{workshops.filter(w=>w.status==="active").length}</strong><small>Active experiences</small></div></div>
        <div><span className="rose"><BookOpen size={22}/></span><div><strong>{programAreas.length}</strong><small>Program areas</small></div></div>
      </div>
      {message && (
        <div className="admin-success-message">
          {message}
        </div>
      )}

      {errorMessage && (
        <div className="admin-error-message">
          {errorMessage}
        </div>
      )}

      <WorkshopDuplicates workshops={workshops} onConsolidated={() => {
        setMessage("Duplicate marked inactive. The experience you kept remains active.");
        loadWorkshops();
      }} />

      <section className="admin-workshop-filters" aria-label="Experience filters">
        <div className="admin-search-field">
          <Search size={19} />

          <input
            type="search"
            aria-label="Search experiences"
            placeholder="Search experiences by title, grade or area…"
            value={searchText}
            onChange={(event) =>
              setSearchText(
                event.target.value
              )
            }
          />
        </div>

        <select
          aria-label="Filter experiences by program area"
          value={programFilter}
          onChange={(event) =>
            setProgramFilter(
              event.target.value
            )
          }
        >
          <option value="all">
            All Program Areas
          </option>

          {programAreas.map(
            (programArea) => (
              <option
                key={programArea}
                value={programArea}
              >
                {programArea}
              </option>
            )
          )}
        </select>

        <select
          aria-label="Filter experiences by status"
          value={statusFilter}
          onChange={(event) =>
            setStatusFilter(
              event.target.value
            )
          }
        >
          <option value="all">
            All Statuses
          </option>

          <option value="active">
            Active
          </option>

          <option value="inactive">
            Inactive
          </option>
        </select>
        <label><input type="checkbox" checked={reviewTagsOnly} onChange={event => setReviewTagsOnly(event.target.checked)} /> Needs school tags ({needsTags.size})</label>
      </section>

      <section className="admin-workshop-table-card">
        {loading ? (
          <div className="admin-workshop-loading">
            <LoaderCircle
              size={30}
              className="button-spinner"
            />

            Loading experiences...
          </div>
        ) : filteredWorkshops.length ===
          0 ? (
          <div className="admin-workshop-empty">
            <FileSpreadsheet
              size={46}
            />

            <h2>No experiences found</h2>

            <p>
              Import the client Excel file or create
              an experience manually.
            </p>
          </div>
        ) : (
          <div className="admin-table-scroll">
            <table className="admin-workshop-table">
              <thead>
                <tr>
                  <th>Experience</th>
                  <th>Program Area</th>
                  <th>Artwork</th>
                  <th>Grade</th>
                  <th>Mode</th>
                  <th>XP</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredWorkshops.map(
                  (workshop) => (
                    <tr key={workshop.id}>
                      <td>
                        <strong>
                          {workshop.title}
                        </strong>

                        <span>
                          {workshop.category}
                        </span>
                      </td>

                      <td>
                        {workshop.programArea}
                      </td>
                      <td><span className={workshop.image ? "text-emerald-700" : "text-amber-700"}>{workshop.image ? "Assigned" : "Needs image"}</span></td>

                      <td>
                        {workshop.grade}
                      </td>

                      <td>
                        {workshop.learningMode}
                      </td>

                      <td>
                        {getConfiguredWorkshopXp(workshop) ?? "Not set"}
                      </td>

                      <td>
                        <span
                          className={`admin-status-badge ${workshop.status}`}
                        >
                          {workshop.status}
                        </span>
                      </td>

                      <td>
                        <div className="admin-row-actions">
                          <button type="button" title="Manage sessions" aria-label={"Manage sessions for " + workshop.title} onClick={() => setSessionWorkshop(workshop)}>
                            <CalendarDays size={18} />
                          </button>
                          <button type="button" title="Duplicate experience" aria-label={"Duplicate experience " + workshop.title}
                            onClick={() => openDuplicateForm(workshop)}>
                            <Copy size={18} />
                          </button>
                          <button
                            type="button"
                            aria-label="Edit experience"
                            onClick={() =>
                              openEditForm(
                                workshop
                              )
                            }
                          >
                            <Edit3
                              size={18}
                            />
                          </button>

                          <button
                            type="button"
                            className="delete"
                            aria-label="Delete experience"
                            onClick={() =>
                              handleDeleteWorkshop(
                                workshop
                              )
                            }
                          >
                            <Trash2
                              size={18}
                            />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {sessionWorkshop && <WorkshopSessionsPanel workshop={sessionWorkshop} onClose={() => setSessionWorkshop(null)} onUpdated={loadWorkshops} />}

      {showForm && (
        <div className="admin-form-overlay">
          <section className="admin-workshop-form-card">
            <div className="admin-form-header">
              <div>
                <span>
                  {editingWorkshop
                    ? "EDIT EXPERIENCE"
                    : duplicatingWorkshop ? "DUPLICATE EXPERIENCE" : "NEW EXPERIENCE"}
                </span>

                <h2>
                  {editingWorkshop
                    ? "Update Experience"
                    : duplicatingWorkshop ? "Create Independent Experience Copy" : "Create Experience"}
                </h2>
                {duplicatingWorkshop && (
                  <p className="mt-2 max-w-lg text-xs text-slate-600">
                    Experience details are copied into a new inactive record. Review the dates and registration URL before publishing; sessions, attendance and student history are never copied.
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={() =>
                  setShowForm(false)
                }
              >
                <X size={23} />
              </button>
            </div>

            <form
              className="admin-workshop-form"
              onSubmit={
                handleSaveWorkshop
              }
            >
              <FormField
                label="Experience Title"
                name="title"
                value={
                  formData.title
                }
                onChange={
                  handleInputChange
                }
                required
              />

              <div className="admin-form-two-columns">
                <WorkshopSelect label="Program Area" name="programArea" value={formData.programArea}
                  options={[...new Set([...workshopProgramAreas, ...workshops.map(workshop =>
                    normalizeWorkshopOption(workshop.programArea, workshopProgramAreas)).filter(Boolean)])]}
                  onChange={handleInputChange} />
                <WorkshopSelect label="Category" name="category" value={formData.category}
                  options={[...new Set([...workshopCategories, ...workshops.map(workshop =>
                    normalizeWorkshopOption(workshop.category, workshopCategories)).filter(Boolean)])]}
                  onChange={handleInputChange} />
              </div>
              <div className="admin-form-two-columns">
                <WorkshopSelect label="Minimum grade" name="minGrade" value={formData.minGrade}
                  options={gradeOptions} onChange={handleInputChange} />
                <WorkshopSelect label="Maximum grade" name="maxGrade" value={formData.maxGrade}
                  options={gradeOptions} onChange={handleInputChange} />
              </div>
              <fieldset className="rounded-xl border border-slate-200 p-3">
                <legend className="px-1 text-sm font-semibold">Interest tags</legend>
                <div className="flex flex-wrap gap-3 text-sm">
                  {[...new Set([...workshopInterests, ...formData.interestTags])].map(interest => (
                    <label key={interest} className="inline-flex items-center gap-2">
                      <input type="checkbox" checked={formData.interestTags.includes(interest)}
                        onChange={event => {
                          const checked = event.target.checked;
                          setFormData(current => ({ ...current, interestTags: checked
                            ? [...current.interestTags, interest]
                            : current.interestTags.filter(tag => tag !== interest) }));
                        }} />
                      {interest}
                    </label>
                  ))}
                </div>
              </fieldset>

              <label className="admin-form-field">
                <span>
                  Description
                </span>

                <textarea
                  name="description"
                  rows={5}
                  value={
                    formData.description
                  }
                  onChange={
                    handleInputChange
                  }
                />
              </label>

              <div className="admin-form-two-columns">
                <label className="admin-form-field">
                  <span>
                    Learning Mode
                  </span>

                  <select
                    name="learningMode"
                    value={
                      formData.learningMode
                    }
                    onChange={
                      handleInputChange
                    }
                  >
                    <option value="in-person">
                      In Person
                    </option>

                    <option value="online">
                      Online
                    </option>

                    <option value="both">
                      Both
                    </option>
                  </select>
                </label>

                <label className="admin-form-field">
                  <span>
                    Status
                  </span>

                  <select
                    name="status"
                    value={
                      formData.status
                    }
                    onChange={
                      handleInputChange
                    }
                  >
                    <option value="active">
                      Active
                    </option>

                    <option value="inactive">
                      Inactive
                    </option>
                  </select>
                </label>
              </div>

              <div className="admin-form-two-columns">
                <FormField
                  label="Start Date"
                  name="startDate"
                  type="date"
                  value={
                    formData.startDate
                  }
                  onChange={
                    handleInputChange
                  }
                />

                <FormField
                  label="End Date"
                  name="endDate"
                  type="date"
                  value={
                    formData.endDate
                  }
                  onChange={
                    handleInputChange
                  }
                />
              </div>

              <div className="admin-form-two-columns">
                <FormField
                  label="Time"
                  name="time"
                  value={
                    formData.time
                  }
                  onChange={
                    handleInputChange
                  }
                />

                <FormField
                  label="Location"
                  name="location"
                  value={
                    formData.location
                  }
                  onChange={
                    handleInputChange
                  }
                />
              </div>

              <div className="admin-form-two-columns">
                <FormField
                  label="Capacity"
                  name="capacity"
                  type="number"
                  value={
                    formData.capacity
                  }
                  onChange={
                    handleInputChange
                  }
                />

                <FormField
                  label="XP Reward (for this experience)"
                  name="xpReward"
                  type="number"
                  value={
                    formData.xpReward
                  }
                  onChange={
                    handleInputChange
                  }
                />
              </div>

              <FormField
                label="Information URL"
                name="informationUrl"
                type="url"
                value={
                  formData.informationUrl
                }
                onChange={
                  handleInputChange
                }
              />

              <FormField
                label="Registration URL"
                name="registrationUrl"
                type="url"
                value={
                  formData.registrationUrl
                }
                onChange={
                  handleInputChange
                }
              />

              {!editingWorkshop && (
                <label className="grid gap-2 text-sm font-semibold">
                  Experience image (optional)
                  <input type="file" accept="image/png,image/jpeg,image/webp" disabled={saving}
                    onChange={event => setCreateArtwork(event.target.files?.[0] || null)} />
                  <span className="text-xs font-normal">PNG, JPG or WebP up to 5 MB. Uploads when you save.</span>
                </label>
              )}
              {editingWorkshop && <MediaUploader key={editingWorkshop.id} kind="workshop" recordId={editingWorkshop.id} initialUrl={editingWorkshop.image || ""} onUploaded={() => {loadWorkshops();setMessage("Experience image uploaded and saved.");}} />}

              <div className="admin-form-buttons">
                <button
                  type="button"
                  className="admin-cancel-button"
                  onClick={() =>
                    setShowForm(false)
                  }
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="admin-save-button"
                  disabled={saving}
                >
                  {saving ? (
                    <>
                      <LoaderCircle
                        size={19}
                        className="button-spinner"
                      />

                      Saving...
                    </>
                  ) : editingWorkshop ? (
                    "Update Experience"
                  ) : (
                    "Create Experience"
                  )}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </main>
  );
}

function FormField({
  label,
  name,
  value,
  onChange,
  type = "text",
  required = false,
}) {
  return (
    <label className="admin-form-field">
      <span>{label}</span>

      <input
        name={name}
        type={type}
        value={value}
        required={required}
        onChange={onChange}
      />
    </label>
  );
}