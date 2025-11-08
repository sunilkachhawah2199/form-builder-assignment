// API Configuration
const API_BASE = "/api/public";

// State
let currentFormId = null;
let currentFormData = null;

// Initialize
document.addEventListener("DOMContentLoaded", () => {
  loadForms();
  setupEventListeners();
});

// Event Listeners
function setupEventListeners() {
  document
    .getElementById("backToList")
    .addEventListener("click", showFormsList);
  document
    .getElementById("submissionForm")
    .addEventListener("submit", handleFormSubmit);
  document
    .getElementById("resetForm")
    .addEventListener("click", resetFormFields);
  document.getElementById("submitAnother").addEventListener("click", () => {
    hideMessage("submitSuccess");
    resetFormFields();
    document.getElementById("submissionForm").style.display = "block";
  });
}

// Load all forms
async function loadForms() {
  const loadingEl = document.getElementById("loadingForms");
  const containerEl = document.getElementById("formsContainer");
  const noFormsEl = document.getElementById("noForms");

  try {
    loadingEl.style.display = "block";
    containerEl.innerHTML = "";
    noFormsEl.style.display = "none";

    const response = await fetch(`${API_BASE}/forms`);
    const data = await response.json();

    loadingEl.style.display = "none";

    if (data.success && data.data.length > 0) {
      renderFormsList(data.data);
    } else {
      noFormsEl.style.display = "block";
    }
  } catch (error) {
    loadingEl.style.display = "none";
    showError("Failed to load forms. Please try again later.");
    console.error("Error loading forms:", error);
  }
}

// Render forms list
function renderFormsList(forms) {
  const container = document.getElementById("formsContainer");
  container.innerHTML = "";

  forms.forEach((form) => {
    const formCard = document.createElement("div");
    formCard.className = "form-card-item";
    formCard.onclick = () => loadForm(form._id);

    const fieldCount = form.fields ? form.fields.length : 0;
    const description = form.description || "Click to fill out this form";

    formCard.innerHTML = `
            <h3>${escapeHtml(form.title)}</h3>
            <p>${escapeHtml(description)}</p>
            <div class="form-meta">
                <span class="field-count">${fieldCount} field${
      fieldCount !== 1 ? "s" : ""
    }</span>
                <span>→</span>
            </div>
        `;

    container.appendChild(formCard);
  });
}

// Load specific form
async function loadForm(formId) {
  try {
    const response = await fetch(`${API_BASE}/forms/${formId}`);
    const data = await response.json();

    if (data.success && data.data) {
      currentFormId = formId;
      currentFormData = data.data;
      renderFormView(data.data);
      showFormView();
    } else {
      showError("Failed to load form. Please try again.");
    }
  } catch (error) {
    showError("Failed to load form. Please try again later.");
    console.error("Error loading form:", error);
  }
}

// Render form view
function renderFormView(form) {
  document.getElementById("formTitle").textContent = form.title;

  const descriptionEl = document.getElementById("formDescription");
  if (form.description) {
    descriptionEl.textContent = form.description;
    descriptionEl.style.display = "block";
  } else {
    descriptionEl.style.display = "none";
  }

  const fieldsContainer = document.getElementById("formFields");
  fieldsContainer.innerHTML = "";

  // Sort fields by order
  const sortedFields = [...form.fields].sort((a, b) => a.order - b.order);

  sortedFields.forEach((field) => {
    const fieldDiv = document.createElement("div");
    fieldDiv.className = "form-field";
    fieldDiv.innerHTML = renderField(field);
    fieldsContainer.appendChild(fieldDiv);
  });

  // Add file input listeners
  setTimeout(() => {
    document.querySelectorAll(".file-input").forEach((input) => {
      input.addEventListener("change", handleFileChange);
    });
  }, 0);
}

// Handle file input changes
function handleFileChange(e) {
  const input = e.target;
  const fieldId = input.getAttribute("data-field-id");
  const fileInfoDiv = document.getElementById(`fileInfo_${fieldId}`);
  const fileNameSpan = document.getElementById(`fileName_${fieldId}`);
  const fileSizeSpan = document.getElementById(`fileSize_${fieldId}`);

  if (input.files && input.files[0]) {
    const file = input.files[0];
    const fileSizeMB = (file.size / (1024 * 1024)).toFixed(2);

    fileNameSpan.textContent = file.name;
    fileSizeSpan.textContent = `(${fileSizeMB} MB)`;
    fileInfoDiv.style.display = "block";

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert("File size must be less than 5MB");
      input.value = "";
      fileInfoDiv.style.display = "none";
    }
  } else {
    fileInfoDiv.style.display = "none";
  }
}

// Render individual field
function renderField(field) {
  const required = field.required ? "required" : "";
  const requiredLabel = field.required ? '<span class="required">*</span>' : "";
  const label = `<label for="field_${field._id}">${escapeHtml(
    field.label
  )}${requiredLabel}</label>`;

  switch (field.type) {
    case "text":
    case "email":
    case "tel":
    case "url":
    case "number":
    case "date":
    case "time":
    case "datetime-local":
      return `
                ${label}
                <input 
                    type="${field.type}" 
                    id="field_${field._id}" 
                    name="${field.name}" 
                    ${required}
                    placeholder="${field.placeholder || ""}"
                />
            `;

    case "textarea":
      return `
                ${label}
                <textarea 
                    id="field_${field._id}" 
                    name="${field.name}" 
                    ${required}
                    placeholder="${field.placeholder || ""}"
                ></textarea>
            `;

    case "select":
      const options = field.options || [];
      const optionsHtml = options
        .map((opt) => {
          // Handle both old string format and new object format
          const value = typeof opt === "string" ? opt : opt.value;
          const label = typeof opt === "string" ? opt : opt.label;
          return `<option value="${escapeHtml(value)}">${escapeHtml(
            label
          )}</option>`;
        })
        .join("");
      return `
                ${label}
                <select id="field_${field._id}" name="${field.name}" ${required}>
                    <option value="">Select an option</option>
                    ${optionsHtml}
                </select>
            `;

    case "checkbox":
      return `
                <div class="checkbox-label">
                    <input 
                        type="checkbox" 
                        id="field_${field._id}" 
                        name="${field.name}" 
                        ${required}
                    />
                    <label for="field_${field._id}">${escapeHtml(
        field.label
      )}${requiredLabel}</label>
                </div>
            `;

    case "radio":
      const radioOptions = field.options || [];
      const radioHtml = radioOptions
        .map((opt, idx) => {
          // Handle both old string format and new object format
          const value = typeof opt === "string" ? opt : opt.value;
          const optLabel = typeof opt === "string" ? opt : opt.label;
          return `
                <div class="radio-label">
                    <input 
                        type="radio" 
                        id="field_${field._id}_${idx}" 
                        name="${field.name}" 
                        value="${escapeHtml(value)}"
                        ${required}
                    />
                    <label for="field_${field._id}_${idx}">${escapeHtml(
            optLabel
          )}</label>
                </div>
            `;
        })
        .join("");
      return `
                ${label}
                ${radioHtml}
            `;

    case "file":
      return `
                ${label}
                <input 
                    type="file" 
                    id="field_${field._id}" 
                    name="${field.name}" 
                    ${required}
                    accept="image/*,.pdf"
                    data-field-id="${field._id}"
                    class="file-input"
                />
                <div class="file-info" id="fileInfo_${field._id}" style="display: none; margin-top: 8px; font-size: 14px; color: #666;">
                    <span id="fileName_${field._id}"></span>
                    <span id="fileSize_${field._id}" style="margin-left: 8px;"></span>
                </div>
            `;

    default:
      return `
                ${label}
                <input 
                    type="text" 
                    id="field_${field._id}" 
                    name="${field.name}" 
                    ${required}
                />
            `;
  }
}

// Handle form submission
async function handleFormSubmit(e) {
  e.preventDefault();

  hideMessage("submitError");

  const formData = new FormData(e.target);
  const data = {};

  // Build submission data
  for (let [key, value] of formData.entries()) {
    data[key] = value;
  }

  // Handle checkboxes - convert to boolean
  currentFormData.fields.forEach((field) => {
    if (field.type === "checkbox") {
      if (field.name in data) {
        // Checkbox is checked, convert "on" to true
        data[field.name] = true;
      } else {
        // Checkbox is not checked
        data[field.name] = false;
      }
    }
  });

  try {
    const submitBtn = e.target.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.textContent = "Submitting...";

    // Handle file uploads - convert to base64
    const fileFields = currentFormData.fields.filter((f) => f.type === "file");
    for (const field of fileFields) {
      const fileInput = document.querySelector(`input[name="${field.name}"]`);
      if (fileInput && fileInput.files && fileInput.files[0]) {
        const file = fileInput.files[0];
        const base64 = await fileToBase64(file);
        data[field.name] = {
          filename: file.name,
          mimetype: file.type,
          size: file.size,
          data: base64,
        };
      }
    }

    const response = await fetch(`${API_BASE}/forms/${currentFormId}/submit`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ responses: data }),
    });

    const result = await response.json();

    submitBtn.disabled = false;
    submitBtn.textContent = "Submit Form";

    if (result.success) {
      // Hide form and show success message
      document.getElementById("submissionForm").style.display = "none";
      showMessage("submitSuccess");
    } else {
      showMessage(
        "submitError",
        result.error || "Failed to submit form. Please check your inputs."
      );
    }
  } catch (error) {
    const submitBtn = e.target.querySelector('button[type="submit"]');
    submitBtn.disabled = false;
    submitBtn.textContent = "Submit Form";

    showMessage(
      "submitError",
      "Failed to submit form. Please try again later."
    );
    console.error("Error submitting form:", error);
  }
}

// Convert file to base64
function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const base64 = reader.result.split(",")[1]; // Remove data:image/png;base64, prefix
      resolve(base64);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// Reset form fields
function resetFormFields() {
  document.getElementById("submissionForm").reset();
}

// Show/hide views
function showFormsList() {
  document.getElementById("formSubmitView").style.display = "none";
  document.getElementById("formsListView").style.display = "block";
  currentFormId = null;
  currentFormData = null;
}

function showFormView() {
  document.getElementById("formsListView").style.display = "none";
  document.getElementById("formSubmitView").style.display = "block";
  document.getElementById("submissionForm").style.display = "block";
  hideMessage("submitSuccess");
  hideMessage("submitError");
}

// Show/hide messages
function showMessage(elementId, message = "") {
  const el = document.getElementById(elementId);
  if (message) {
    el.textContent = message;
  }
  el.style.display = "block";
}

function hideMessage(elementId) {
  const el = document.getElementById(elementId);
  el.style.display = "none";
}

function showError(message) {
  const container = document.getElementById("formsContainer");
  container.innerHTML = `
        <div class="error-message" style="grid-column: 1 / -1;">
            ${escapeHtml(message)}
        </div>
    `;
}

// Utility function to escape HTML
function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}
