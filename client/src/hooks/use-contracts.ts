import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import type { 
  ContractWithDetails, 
  CreateContractRequest 
} from "@shared/schema";

// GET /api/contracts
export function useContracts() {
  return useQuery({
    queryKey: [api.contracts.list.path],
    queryFn: async () => {
      const res = await fetch(api.contracts.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch contracts");
      // @ts-ignore - Schema validation handled by Zod in a real app, assuming correct type here
      return (await res.json()) as ContractWithDetails[];
    },
  });
}

// GET /api/contracts/:id
export function useContract(id: number) {
  return useQuery({
    queryKey: [api.contracts.get.path, id],
    enabled: !!id,
    queryFn: async () => {
      const url = buildUrl(api.contracts.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch contract");
      // @ts-ignore
      return (await res.json()) as ContractWithDetails;
    },
  });
}

// POST /api/contracts
export function useCreateContract() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: CreateContractRequest) => {
      const res = await fetch(api.contracts.create.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create contract");
      return await res.json();
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.contracts.list.path] }),
  });
}

// POST /api/contracts/:id/transition
export function useContractTransition() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, action }: { id: number, action: 'approve' | 'send' | 'sign' | 'lock' | 'revoke' }) => {
      const url = buildUrl(api.contracts.transition.path, { id });
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
        credentials: "include",
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Failed to transition contract");
      }
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.contracts.list.path] });
      // Also invalidate individual contract queries
      queryClient.invalidateQueries({ queryKey: [api.contracts.get.path] });
    },
  });
}
