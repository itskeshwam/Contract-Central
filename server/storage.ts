import { 
  blueprints, fields, contracts, contractFieldValues,
  type Blueprint, type Field, type Contract, type ContractFieldValue,
  type CreateBlueprintRequest, type CreateContractRequest,
  type BlueprintWithFields, type ContractWithDetails
} from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  // Blueprints
  getBlueprints(): Promise<Blueprint[]>;
  getBlueprint(id: number): Promise<BlueprintWithFields | undefined>;
  createBlueprint(data: CreateBlueprintRequest): Promise<BlueprintWithFields>;
  deleteBlueprint(id: number): Promise<void>;

  // Contracts
  getContracts(): Promise<ContractWithDetails[]>;
  getContract(id: number): Promise<ContractWithDetails | undefined>;
  createContract(data: CreateContractRequest): Promise<ContractWithDetails>;
  updateContractStatus(id: number, status: string): Promise<ContractWithDetails>;
}

export class DatabaseStorage implements IStorage {
  async getBlueprints(): Promise<Blueprint[]> {
    return await db.select().from(blueprints);
  }

  async getBlueprint(id: number): Promise<BlueprintWithFields | undefined> {
    const blueprint = await db.select().from(blueprints).where(eq(blueprints.id, id)).limit(1);
    if (!blueprint.length) return undefined;

    const blueprintFields = await db.select().from(fields).where(eq(fields.blueprintId, id));
    return { ...blueprint[0], fields: blueprintFields };
  }

  async createBlueprint(data: CreateBlueprintRequest): Promise<BlueprintWithFields> {
    const [blueprint] = await db.insert(blueprints).values({ name: data.name }).returning();
    
    const createdFields = [];
    if (data.fields.length > 0) {
      const fieldsToInsert = data.fields.map(f => ({
        ...f,
        blueprintId: blueprint.id
      }));
      const inserted = await db.insert(fields).values(fieldsToInsert).returning();
      createdFields.push(...inserted);
    }

    return { ...blueprint, fields: createdFields };
  }

  async deleteBlueprint(id: number): Promise<void> {
    await db.delete(fields).where(eq(fields.blueprintId, id));
    await db.delete(contractFieldValues).where(
      eq(contractFieldValues.contractId, 
         db.select({ id: contracts.id }).from(contracts).where(eq(contracts.blueprintId, id)) as any
      )
    );
    await db.delete(contracts).where(eq(contracts.blueprintId, id));
    await db.delete(blueprints).where(eq(blueprints.id, id));
  }

  async getContracts(): Promise<ContractWithDetails[]> {
    const allContracts = await db.select().from(contracts).orderBy(desc(contracts.createdAt));
    
    const results: ContractWithDetails[] = [];
    
    for (const contract of allContracts) {
      const [blueprint] = await db.select().from(blueprints).where(eq(blueprints.id, contract.blueprintId));
      const values = await db.query.contractFieldValues.findMany({
        where: eq(contractFieldValues.contractId, contract.id),
        with: {
          field: true
        }
      });
      
      if (blueprint) {
        results.push({ ...contract, blueprint, fieldValues: values });
      }
    }
    
    return results;
  }

  async getContract(id: number): Promise<ContractWithDetails | undefined> {
    const contract = await db.select().from(contracts).where(eq(contracts.id, id)).limit(1);
    if (!contract.length) return undefined;

    const [blueprint] = await db.select().from(blueprints).where(eq(blueprints.id, contract[0].blueprintId));
    const values = await db.query.contractFieldValues.findMany({
      where: eq(contractFieldValues.contractId, id),
      with: {
        field: true
      }
    });

    return { ...contract[0], blueprint, fieldValues: values };
  }

  async createContract(data: CreateContractRequest): Promise<ContractWithDetails> {
    const [contract] = await db.insert(contracts).values({
      name: data.name,
      blueprintId: data.blueprintId,
      status: "created"
    }).returning();

    if (data.fieldValues.length > 0) {
      const valuesToInsert = data.fieldValues.map(v => ({
        ...v,
        contractId: contract.id
      }));
      await db.insert(contractFieldValues).values(valuesToInsert);
    }

    return (await this.getContract(contract.id))!;
  }

  async updateContractStatus(id: number, status: string): Promise<ContractWithDetails> {
    await db.update(contracts).set({ status }).where(eq(contracts.id, id));
    return (await this.getContract(id))!;
  }
}

export const storage = new DatabaseStorage();
