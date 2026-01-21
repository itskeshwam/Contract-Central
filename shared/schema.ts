import { pgTable, text, serial, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// === TABLE DEFINITIONS ===

export const blueprints = pgTable("blueprints", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
});

export const fields = pgTable("fields", {
  id: serial("id").primaryKey(),
  blueprintId: integer("blueprint_id").notNull(),
  type: text("type").notNull(), // text | date | signature | checkbox
  label: text("label").notNull(),
  positionX: integer("position_x").default(0),
  positionY: integer("position_y").default(0),
});

export const contracts = pgTable("contracts", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  blueprintId: integer("blueprint_id").notNull(),
  status: text("status").notNull().default("created"), // created | approved | sent | signed | locked | revoked
  createdAt: timestamp("created_at").defaultNow(),
});

export const contractFieldValues = pgTable("contract_field_values", {
  id: serial("id").primaryKey(),
  contractId: integer("contract_id").notNull(),
  fieldId: integer("field_id").notNull(),
  value: text("value"),
});

// === RELATIONS ===

export const blueprintsRelations = relations(blueprints, ({ many }) => ({
  fields: many(fields),
  contracts: many(contracts),
}));

export const fieldsRelations = relations(fields, ({ one }) => ({
  blueprint: one(blueprints, {
    fields: [fields.blueprintId],
    references: [blueprints.id],
  }),
}));

export const contractsRelations = relations(contracts, ({ one, many }) => ({
  blueprint: one(blueprints, {
    fields: [contracts.blueprintId],
    references: [blueprints.id],
  }),
  fieldValues: many(contractFieldValues),
}));

export const contractFieldValuesRelations = relations(contractFieldValues, ({ one }) => ({
  contract: one(contracts, {
    fields: [contractFieldValues.contractId],
    references: [contracts.id],
  }),
  field: one(fields, {
    fields: [contractFieldValues.fieldId],
    references: [fields.id],
  }),
}));

// === BASE SCHEMAS ===

export const insertBlueprintSchema = createInsertSchema(blueprints).omit({ id: true });
export const insertFieldSchema = createInsertSchema(fields).omit({ id: true });
export const insertContractSchema = createInsertSchema(contracts).omit({ id: true, createdAt: true, status: true });
export const insertContractFieldValueSchema = createInsertSchema(contractFieldValues).omit({ id: true });

// === EXPLICIT API CONTRACT TYPES ===

// Base types
export type Blueprint = typeof blueprints.$inferSelect;
export type Field = typeof fields.$inferSelect;
export type Contract = typeof contracts.$inferSelect;
export type ContractFieldValue = typeof contractFieldValues.$inferSelect;

// Request types
export type CreateBlueprintRequest = z.infer<typeof insertBlueprintSchema> & {
  fields: Array<Omit<z.infer<typeof insertFieldSchema>, "blueprintId">>;
};

export type CreateContractRequest = z.infer<typeof insertContractSchema> & {
  fieldValues: Array<{ fieldId: number; value: string }>;
};

// Response types (Aggregated)
export type BlueprintWithFields = Blueprint & { fields: Field[] };
export type ContractWithDetails = Contract & { 
  blueprint: Blueprint; 
  fieldValues: (ContractFieldValue & { field: Field })[];
};
