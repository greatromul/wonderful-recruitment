import fs from "node:fs/promises";

import bodyParser from "body-parser";
import express from "express";

const app = express();

app.use(express.static("images"));
app.use(bodyParser.json());

// CORS

app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*"); // allow all domains
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  next();
});

// Delay middleware - simulate network latency

app.use((req, res, next) => {
  setTimeout(() => {
    next();
  }, 500);
});

// Organizations endpoints

app.get("/api/v1.0/organizations", async (req, res) => {
  const fileContent = await fs.readFile("./data/organizations.json");
  const organizations = JSON.parse(fileContent);

  res.status(200).json({ organizations });
});

app.get("/api/v1.0/organizations/:id", async (req, res) => {
  const organizationId = req.params.id;

  const fileContent = await fs.readFile("./data/organizations.json");
  const organizations = JSON.parse(fileContent);

  const organization = organizations.find((org) => org.id === organizationId);

  if (!organization) {
    return res.status(404).json({ message: "Organization not found" });
  }

  res.status(200).json({ organization });
});

// Vacancies endpoints

app.get("/api/v1.0/vacancies", async (req, res) => {
  const fileContent = await fs.readFile("./data/vacancies.json");
  const vacancies = JSON.parse(fileContent);

  res.status(200).json({ vacancies });
});

app.get("/api/v1.0/vacancies/:id", async (req, res) => {
  const vacancyId = req.params.id;

  const fileContent = await fs.readFile("./data/vacancies.json");
  const vacancies = JSON.parse(fileContent);

  const vacancy = vacancies.find((vac) => vac.id === vacancyId);

  if (!vacancy) {
    return res.status(404).json({ message: "Vacancy not found" });
  }

  res.status(200).json({ vacancy });
});

app.get("/api/v1.0/organizations/:organizationId/vacancies", async (req, res) => {
  const organizationId = req.params.organizationId;

  const fileContent = await fs.readFile("./data/vacancies.json");
  const vacancies = JSON.parse(fileContent);

  const organizationVacancies = vacancies.filter((vac) => vac.organizationId === organizationId);

  res.status(200).json({ vacancies: organizationVacancies });
});

app.post("/api/v1.0/organizations/:organizationId/vacancies", async (req, res) => {
  const organizationId = req.params.organizationId;
  const { title, description } = req.body;

  // Verify organization exists
  const orgFileContent = await fs.readFile("./data/organizations.json");
  const organizations = JSON.parse(orgFileContent);
  const organization = organizations.find((org) => org.id === organizationId);

  if (!organization) {
    return res.status(404).json({ message: "Organization not found" });
  }

  // Read vacancies
  const vacanciesFileContent = await fs.readFile("./data/vacancies.json");
  const vacancies = JSON.parse(vacanciesFileContent);

  // Generate new vacancy ID
  const newVacancyId = `vac-${String(vacancies.length + 1).padStart(3, '0')}`;

  const newVacancy = {
    id: newVacancyId,
    organizationId,
    title,
    description
  };

  const updatedVacancies = [...vacancies, newVacancy];

  await fs.writeFile(
    "./data/vacancies.json",
    JSON.stringify(updatedVacancies, null, 2)
  );

  // Update organization's openPositionsCount
  const updatedOrganization = { ...organization, openPositionsCount: organization.openPositionsCount + 1 };
  const updatedOrganizations = organizations.map((org) => 
    org.id === organizationId ? updatedOrganization : org
  );

  await fs.writeFile(
    "./data/organizations.json",
    JSON.stringify(updatedOrganizations, null, 2)
  );

  res.status(201).json({ vacancy: newVacancy });
});

app.put("/api/v1.0/vacancies/:id", async (req, res) => {
  const vacancyId = req.params.id;
  const { title, description } = req.body;

  const fileContent = await fs.readFile("./data/vacancies.json");
  const vacancies = JSON.parse(fileContent);

  const vacancyIndex = vacancies.findIndex((vac) => vac.id === vacancyId);

  if (vacancyIndex === -1) {
    return res.status(404).json({ message: "Vacancy not found" });
  }

  const updatedVacancy = {
    ...vacancies[vacancyIndex],
    title: title !== undefined ? title : vacancies[vacancyIndex].title,
    description: description !== undefined ? description : vacancies[vacancyIndex].description
  };

  vacancies[vacancyIndex] = updatedVacancy;

  await fs.writeFile(
    "./data/vacancies.json",
    JSON.stringify(vacancies, null, 2)
  );

  res.status(200).json({ vacancy: updatedVacancy });
});

app.delete("/api/v1.0/vacancies/:id", async (req, res) => {
  const vacancyId = req.params.id;

  const vacanciesFileContent = await fs.readFile("./data/vacancies.json");
  const vacancies = JSON.parse(vacanciesFileContent);

  const vacancyIndex = vacancies.findIndex((vac) => vac.id === vacancyId);

  if (vacancyIndex === -1) {
    return res.status(404).json({ message: "Vacancy not found" });
  }

  const deletedVacancy = vacancies[vacancyIndex];
  vacancies.splice(vacancyIndex, 1);

  await fs.writeFile(
    "./data/vacancies.json",
    JSON.stringify(vacancies, null, 2)
  );

  // Update organization's openPositionsCount
  const orgFileContent = await fs.readFile("./data/organizations.json");
  const organizations = JSON.parse(orgFileContent);
  
  const updatedOrganizations = organizations.map((org) => 
    org.id === deletedVacancy.organizationId 
      ? { ...org, openPositionsCount: Math.max(0, org.openPositionsCount - 1) }
      : org
  );

  await fs.writeFile(
    "./data/organizations.json",
    JSON.stringify(updatedOrganizations, null, 2)
  );

  res.status(200).json({ message: "Vacancy deleted successfully" });
});

// 404
app.use((req, res, next) => {
  if (req.method === "OPTIONS") {
    return next();
  }
  res.status(404).json({ message: "404 - Not Found" });
});

app.listen(3000, () => {
  console.log("Backend server is running on http://localhost:3000");
  console.log("\nAvailable endpoints:");
  console.log("  GET    /api/v1.0/organizations");
  console.log("  GET    /api/v1.0/organizations/:id");
  console.log("  GET    /api/v1.0/vacancies");
  console.log("  GET    /api/v1.0/vacancies/:id");
  console.log("  GET    /api/v1.0/organizations/:organizationId/vacancies");
  console.log("  POST   /api/v1.0/organizations/:organizationId/vacancies");
  console.log("  PUT    /api/v1.0/vacancies/:id");
  console.log("  DELETE /api/v1.0/vacancies/:id");
});
