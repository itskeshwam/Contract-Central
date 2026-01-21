import { storage } from "./storage";

async function seed() {
  console.log("Seeding initial example blueprints and contracts...");

  // 1. Standard NDA
  const nda = await storage.createBlueprint({
    name: "Standard Non-Disclosure Agreement",
    fields: [
      { type: "text", label: "Counterparty Name", positionX: 0, positionY: 0 },
      { type: "date", label: "Effective Date", positionX: 0, positionY: 1 },
      { type: "checkbox", label: "Include Non-Compete", positionX: 1, positionY: 1 },
      { type: "signature", label: "Counterparty Signature", positionX: 0, positionY: 2 },
    ],
  });

  // 2. Employment Contract
  const employment = await storage.createBlueprint({
    name: "Employment Contract",
    fields: [
      { type: "text", label: "Employee Name", positionX: 0, positionY: 0 },
      { type: "text", label: "Job Title", positionX: 1, positionY: 0 },
      { type: "date", label: "Start Date", positionX: 0, positionY: 1 },
      { type: "text", label: "Annual Salary", positionX: 1, positionY: 1 },
      { type: "signature", label: "Employee Signature", positionX: 0, positionY: 2 },
    ],
  });

  // 3. Service Level Agreement (SLA)
  const sla = await storage.createBlueprint({
    name: "Service Level Agreement (SLA)",
    fields: [
      { type: "text", label: "Service Provider", positionX: 0, positionY: 0 },
      { type: "text", label: "Client Name", positionX: 1, positionY: 0 },
      { type: "text", label: "Uptime Guarantee (%)", positionX: 0, positionY: 1 },
      { type: "date", label: "Review Date", positionX: 1, positionY: 1 },
      { type: "checkbox", label: "24/7 Support", positionX: 0, positionY: 2 },
    ],
  });

  // Create sample contracts
  const c1 = await storage.createContract({
    name: "NDA - Acme Corp",
    blueprintId: nda.id,
    fieldValues: [
      { fieldId: nda.fields[0].id, value: "Acme Corp" },
      { fieldId: nda.fields[1].id, value: "2024-01-21" },
    ]
  });
  await storage.updateContractStatus(c1.id, "locked");

  const c2 = await storage.createContract({
    name: "Software Engineer Offer - John Doe",
    blueprintId: employment.id,
    fieldValues: [
      { fieldId: employment.fields[0].id, value: "John Doe" },
      { fieldId: employment.fields[1].id, value: "Senior Engineer" },
      { fieldId: employment.fields[3].id, value: "120000" },
    ]
  });
  await storage.updateContractStatus(c2.id, "revoked");

  const c3 = await storage.createContract({
    name: "SLA - Global Tech Solutions",
    blueprintId: sla.id,
    fieldValues: [
      { fieldId: sla.fields[0].id, value: "CloudStack Inc" },
      { fieldId: sla.fields[1].id, value: "Global Tech Solutions" },
      { fieldId: sla.fields[2].id, value: "99.9" },
    ]
  });
  await storage.updateContractStatus(c3.id, "approved");

  console.log("Initial seeding complete!");
}

seed().catch(console.error);
